// Decides whether a covered screenshot is allowed to leave the device.
// The rule: only the exact image the learner looked at and approved can go.
// Changing anything after approving means approving again. Canceling, or a
// screenshot that couldn't be read, sends nothing at all.

// A short fingerprint of the bytes (FNV-1a). It lets the test helper confirm
// it got the right image without keeping the image itself.
export function fingerprint(bytes) {
  let h = 0x811c9dc5;
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export function createSendGate(receiver) {
  let approved = null; // a copy of the approved bytes, only until it's sent or replaced
  let status = "reviewing";

  return {
    get status() {
      return status;
    },
    approve(bytes) {
      if (status === "canceled" || status === "failed") return false;
      approved = new Uint8Array(bytes);
      status = "approved";
      return true;
    },
    // Any change to the covers (or a different screenshot) throws out the old approval.
    edit() {
      if (status === "canceled" || status === "failed") return;
      approved = null;
      status = "reviewing";
    },
    cancel() {
      approved = null;
      status = "canceled";
    },
    fail(reason) {
      approved = null;
      status = "failed";
      return reason;
    },
    send(bytes) {
      if (status !== "approved" || !approved) return { sent: false, reason: status === "reviewing" ? "not-approved" : status };
      if (!same(approved, bytes)) return { sent: false, reason: "changed-since-review" };
      receiver.receive(new Uint8Array(bytes));
      approved = null;
      status = "sent";
      return { sent: true };
    },
  };
}

// A stand-in for the help bot's server. It lives in memory and keeps only a
// count and the fingerprint of the last image, never the image or any text.
export function createFakeReceiver() {
  let count = 0;
  let last = null;
  return {
    receive(bytes) {
      count += 1;
      last = fingerprint(bytes);
    },
    get count() {
      return count;
    },
    matches(bytes) {
      return last !== null && last === fingerprint(bytes);
    },
  };
}
