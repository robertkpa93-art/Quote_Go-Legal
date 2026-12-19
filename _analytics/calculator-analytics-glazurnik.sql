SET LOCAL lock_timeout = '4s';
ALTER TABLE public.demo_quote_events
  DROP CONSTRAINT demo_quote_events_calculator_metadata_check,
  ADD CONSTRAINT demo_quote_events_calculator_metadata_check CHECK (
    (event_id IS NULL AND session_id IS NULL AND traffic_source IS NULL AND utm_source IS NULL
      AND utm_medium IS NULL AND utm_campaign IS NULL AND device_type IS NULL)
    OR
    (event_id IS NOT NULL AND session_id IS NOT NULL AND industry IS NULL
      AND event IN ('calculator_opened','calculator_started','calculator_pdf_clicked','calculator_pdf_generated','calculator_pdf_error','calculator_pdf_blocked','calculator_play_clicked')
      AND traffic_source IS NOT NULL AND traffic_source IN ('direct_or_unknown','facebook','messenger','instagram','google','tiktok','quotegoapp','other','qa')
      AND device_type IS NOT NULL AND device_type IN ('desktop','mobile','tablet')
      AND (utm_source IS NULL OR utm_source IN ('facebook','messenger','instagram','google','tiktok','quotegoapp','qa','other'))
      AND (utm_medium IS NULL OR utm_medium IN ('social','organic','paid','cpc','paid_social','referral','messenger','kalkulator-brukarza','kalkulator-glazurnika','test','other'))
      AND (utm_campaign IS NULL OR utm_campaign IN ('kalkulator_brukarza','kalkulator_glazurnika','calculator_qa','quotego','other'))
    )
  );