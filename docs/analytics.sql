CREATE TABLE IF NOT EXISTS totals(day TEXT, path TEXT, event TEXT, channel TEXT, returning_visit INTEGER, n INTEGER, PRIMARY KEY(day,path,event,channel,returning_visit));
CREATE VIEW IF NOT EXISTS launch AS
SELECT path,
  sum(iif(event='page_view',n,0)) AS views,
  sum(iif(event='visible_seconds',n,0)) AS seconds,
  round(1.0*sum(iif(event='visible_seconds',n,0))/nullif(sum(iif(event='page_view',n,0)),0),1) AS avg_seconds,
  sum(iif(event='component_interacted',n,0)) AS interactions,
  sum(iif(event='code_copied',n,0)) AS code,
  sum(iif(event='prompt_copied',n,0)) AS prompts,
  sum(iif(event='install_command_copied',n,0)) AS commands,
  sum(iif(event='download_clicked',n,0)) AS downloads,
  sum(iif(event='github_clicked',n,0)) AS github,
  sum(iif(event='component_saved',n,0)) AS saves,
  sum(iif(event='share_clicked',n,0)) AS shares
FROM totals WHERE day>=date('now','-6 days') GROUP BY path ORDER BY seconds DESC;
