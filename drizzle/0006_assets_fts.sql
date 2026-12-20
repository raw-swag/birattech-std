CREATE INDEX IF NOT EXISTS idx_assets_display_name ON assets(display_name);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_assets_kind_created ON assets(kind, created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_assets_sha256 ON assets(sha256);
