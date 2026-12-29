CREATE TABLE desk (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE bootstrap (id INTEGER PRIMARY KEY CHECK(id=1), owner TEXT NOT NULL);
