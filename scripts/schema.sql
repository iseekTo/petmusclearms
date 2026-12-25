CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY, platform TEXT, path TEXT, answer TEXT, language TEXT DEFAULT 'en-US', created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE VIEW IF NOT EXISTS export_feedback AS SELECT platform,path,language,created, char(39)||answer as safe_answer FROM feedback;
CREATE TABLE IF NOT EXISTS edits(id TEXT PRIMARY KEY, visitor TEXT NOT NULL, ts INTEGER NOT NULL, cost INTEGER NOT NULL);
