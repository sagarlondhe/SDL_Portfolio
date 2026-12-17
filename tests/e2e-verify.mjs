import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sdl-cv-e2e-"));
const port = 3456;
const adminToken = "test-admin-token-2026";

const srv = spawn(
  process.execPath,
  [path.join("node_modules", "next", "dist", "bin", "next"), "start", "-H", "127.0.0.1", "-p", String(port)],
  {
    env: {
      ...process.env,
      ADMIN_TOKEN: adminToken,
      CV_STORAGE_DIR: tmpDir,
      CV_MAX_FILE_SIZE_MB: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  }
);

let logs = "";
srv.stdout.on("data", (chunk) => {
  logs += chunk.toString();
});
srv.stderr.on("data", (chunk) => {
  logs += chunk.toString();
});

async function waitReady() {
  for (let i = 0; i < 60; i++) {
    if (logs.includes("Ready in")) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/api/cv/latest`);
        if (r.ok || r.status === 404) return;
      } catch {
        // retry
      }
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not become ready. Logs:\n${logs}`);
}

try {
  await waitReady();
  const base = `http://127.0.0.1:${port}`;

  // 1. Pages
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes("Sagar Londhe"));
  const adminPage = await fetch(`${base}/admin/cv`);
  assert.equal(adminPage.status, 200);

  // 2. Seeded CV & download
  const latest1 = await (await fetch(`${base}/api/cv/latest`)).json();
  assert.equal(latest1.success, true);
  assert.equal(latest1.data.filename, "Sagar_MERN_Stack_CV_16_Dec_2026.pdf");
  const dl1 = await fetch(`${base}/api/cv/download`);
  assert.equal(dl1.status, 200);
  assert.equal(dl1.headers.get("content-type"), "application/pdf");
  const dlBuf = Buffer.from(await dl1.arrayBuffer());
  assert.equal(dlBuf.subarray(0, 5).toString("ascii"), "%PDF-");

  // 3. Unauthorized upload
  const fdUnauth = new FormData();
  fdUnauth.append(
    "file",
    new Blob(["%PDF-1.4\ntest"], { type: "application/pdf" }),
    "Sagar_MERN_Stack_CV_20_Dec_2026.pdf"
  );
  const rUnauth = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    body: fdUnauth,
  });
  assert.equal(rUnauth.status, 401);

  // 4. Invalid filename
  const fdBadName = new FormData();
  fdBadName.append(
    "file",
    new Blob(["%PDF-1.4\ntest"], { type: "application/pdf" }),
    "bad_name.pdf"
  );
  const rBadName = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: fdBadName,
  });
  assert.equal(rBadName.status, 400);

  // 5. Non-PDF signature
  const fdBadPdf = new FormData();
  fdBadPdf.append(
    "file",
    new Blob(["NOT_A_PDF"], { type: "application/pdf" }),
    "Sagar_MERN_Stack_CV_20_Dec_2026.pdf"
  );
  const rBadPdf = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: fdBadPdf,
  });
  assert.equal(rBadPdf.status, 400);

  // 6. Oversized (> 1MB)
  const bigBuf = Buffer.concat([
    Buffer.from("%PDF-1.4\n"),
    Buffer.alloc(1024 * 1024 + 50, 65),
  ]);
  const fdBig = new FormData();
  fdBig.append(
    "file",
    new Blob([bigBuf], { type: "application/pdf" }),
    "Sagar_MERN_Stack_CV_20_Dec_2026.pdf"
  );
  const rBig = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: fdBig,
  });
  assert.equal(rBig.status, 413);

  // 7. Valid upload
  const fdOk = new FormData();
  fdOk.append(
    "file",
    new Blob(["%PDF-1.4\nNew CV version 20 Dec 2026\n%%EOF"], {
      type: "application/pdf",
    }),
    "Sagar_MERN_Stack_CV_20_Dec_2026.pdf"
  );
  const rOk = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: fdOk,
  });
  assert.equal(rOk.status, 201);
  const uploaded = await rOk.json();
  assert.equal(uploaded.data.isPublished, true);

  // 8. Duplicate upload rejected (409)
  const rDup = await fetch(`${base}/api/admin/cv/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${adminToken}` },
    body: fdOk,
  });
  assert.equal(rDup.status, 409);

  // 9. History & publish switch
  const hist = await (
    await fetch(`${base}/api/admin/cv/history`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
  ).json();
  assert.equal(hist.data.length, 2);
  const older = hist.data.find(
    (v) => v.filename === "Sagar_MERN_Stack_CV_16_Dec_2026.pdf"
  );
  const pubRes = await fetch(`${base}/api/admin/cv/${older.id}/publish`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(pubRes.status, 200);
  const latest2 = await (await fetch(`${base}/api/cv/latest`)).json();
  assert.equal(latest2.data.filename, "Sagar_MERN_Stack_CV_16_Dec_2026.pdf");

  // 10. Delete both -> 404 graceful empty state
  for (const v of hist.data) {
    const delRes = await fetch(`${base}/api/admin/cv/${v.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(delRes.status, 200);
  }
  const emptyLatest = await fetch(`${base}/api/cv/latest`);
  assert.equal(emptyLatest.status, 404);

  // 11. Contact API validation & mailto fallback
  const badContact = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "A",
      email: "bad",
      subject: "Hi",
      message: "short",
    }),
  });
  assert.equal(badContact.status, 400);

  const okContact = await (
    await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Priya Recruiter",
        email: "priya@example.com",
        subject: "Interview Invite",
        message: "We reviewed your MERN and ASP.NET experience.",
      }),
    })
  ).json();
  assert.equal(okContact.success, true);
  assert.equal(okContact.delivered, false);
  assert.equal(okContact.fallback, "mailto");

  console.log("ALL E2E VERIFICATION CHECKS PASSED (11/11)");
} finally {
  srv.kill();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
