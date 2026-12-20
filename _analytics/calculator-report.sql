-- Calculator analytics v2, read-only. Europe/Warsaw, visits grouped by opening date.
-- A visit ID lives only for the open document; not a unique person or a persistent browser ID.
-- Exclude tagged QA visits. Historical clicks without session IDs are reported separately.
WITH visit_cohort AS (
  SELECT session_id, (created_at AT TIME ZONE 'Europe/Warsaw')::date AS visit_day,
         traffic_source,device_type,utm_source,utm_medium,utm_campaign
  FROM public.demo_quote_events
  WHERE event='calculator_opened' AND session_id IS NOT NULL AND traffic_source <> 'qa'
), visits AS (
  SELECT v.session_id,v.visit_day,v.traffic_source,v.device_type,v.utm_source,v.utm_medium,v.utm_campaign,
    count(*) FILTER (WHERE e.event='calculator_started') AS starts,
    count(*) FILTER (WHERE e.event='calculator_pdf_clicked') AS pdf_clicks,
    count(*) FILTER (WHERE e.event='calculator_pdf_generated') AS pdf_generated,
    count(*) FILTER (WHERE e.event='calculator_pdf_error') AS pdf_errors,
    count(*) FILTER (WHERE e.event='calculator_pdf_blocked') AS pdf_blocked,
    count(*) FILTER (WHERE e.event='calculator_play_clicked') AS play_clicks
  FROM visit_cohort v JOIN public.demo_quote_events e USING(session_id)
  GROUP BY v.session_id,v.visit_day,v.traffic_source,v.device_type,v.utm_source,v.utm_medium,v.utm_campaign
), periods AS (
  SELECT 'day' AS period,visit_day::text AS date_label,* FROM visits
  UNION ALL SELECT 'week',date_trunc('week',visit_day::timestamp)::date::text,* FROM visits
  UNION ALL SELECT 'all','all',* FROM visits
)
SELECT period,date_label,count(*) AS visits,
  count(*) FILTER (WHERE starts>0) AS started_visits,
  sum(pdf_clicks) AS pdf_clicks,sum(pdf_generated) AS pdf_generated,sum(pdf_errors) AS pdf_errors,sum(pdf_blocked) AS pdf_blocked,
  sum(play_clicks) AS play_clicks,count(*) FILTER (WHERE play_clicks>0) AS play_visits,
  round(100.0*count(*) FILTER (WHERE starts>0)/nullif(count(*),0),2) AS start_rate_pct,
  round(100.0*count(*) FILTER (WHERE pdf_generated>0)/nullif(count(*),0),2) AS pdf_generation_rate_pct,
  round(100.0*count(*) FILTER (WHERE play_clicks>0)/nullif(count(*),0),2) AS play_rate_pct
FROM periods GROUP BY period,date_label ORDER BY period,date_label DESC;

-- Acquisition by normalized campaign and device.
SELECT traffic_source,utm_source,utm_medium,utm_campaign,device_type,
  count(DISTINCT session_id) FILTER (WHERE event='calculator_opened') AS visits,
  count(DISTINCT session_id) FILTER (WHERE event='calculator_started') AS started_visits,
  count(*) FILTER (WHERE event='calculator_pdf_generated') AS pdf_generated,
  count(*) FILTER (WHERE event='calculator_play_clicked') AS play_clicks
FROM public.demo_quote_events
WHERE session_id IS NOT NULL AND traffic_source NOT IN ('qa','expertbud')
GROUP BY traffic_source,utm_source,utm_medium,utm_campaign,device_type ORDER BY visits DESC;

-- Preserve pre-v2 data without inventing a conversion rate from old clicks.
SELECT event,count(*) AS historical_clicks FROM public.demo_quote_events
WHERE session_id IS NULL AND event IN ('calculator_pdf_clicked','calculator_play_clicked')
GROUP BY event ORDER BY event;

-- Compare each calculator separately; old rows belong to the paver calculator.
SELECT CASE WHEN utm_campaign='kalkulator_glazurnika' THEN 'glazurnik' WHEN utm_campaign='kalkulator_remontow' THEN 'remonty' ELSE 'brukarz' END AS calculator,
  count(DISTINCT session_id) FILTER (WHERE event='calculator_opened') AS visits,
  count(*) FILTER (WHERE event='calculator_pdf_clicked') AS pdf_clicks,
  count(*) FILTER (WHERE event='calculator_pdf_generated') AS pdf_generated,
  count(*) FILTER (WHERE event='calculator_play_clicked') AS play_clicks
FROM public.demo_quote_events
WHERE session_id IS NOT NULL AND traffic_source NOT IN ('qa','expertbud')
GROUP BY 1 ORDER BY 1;
