CREATE TABLE IF NOT EXISTS feedback (
 id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, bucket INTEGER NOT NULL,
 point_id TEXT NOT NULL, edition TEXT NOT NULL, reason TEXT NOT NULL,
 note TEXT NOT NULL CHECK(length(note)<=500), fingerprint TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','reviewed','dismissed'))
);
CREATE INDEX IF NOT EXISTS feedback_bucket ON feedback(bucket);
CREATE INDEX IF NOT EXISTS feedback_created ON feedback(created_at);
