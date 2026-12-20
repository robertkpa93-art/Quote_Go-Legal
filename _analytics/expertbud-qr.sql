set local lock_timeout = '4s';
alter table public.demo_quote_events
  add constraint demo_quote_events_calculator_metadata_expertbud_check
  check (
    (event not in ('qr_landing_opened', 'qr_test_landing_opened', 'qr_brukarz_opened', 'qr_test_brukarz_opened', 'qr_ogrodzenia_opened', 'qr_test_ogrodzenia_opened', 'qr_glazurnik_opened', 'qr_test_glazurnik_opened', 'qr_remonty_opened', 'qr_test_remonty_opened') and (((event_id IS NULL) AND (session_id IS NULL) AND (traffic_source IS NULL) AND (utm_source IS NULL) AND (utm_medium IS NULL) AND (utm_campaign IS NULL) AND (device_type IS NULL)) OR ((event_id IS NOT NULL) AND (session_id IS NOT NULL) AND (industry IS NULL) AND (event = ANY (ARRAY['calculator_opened'::text, 'calculator_started'::text, 'calculator_pdf_clicked'::text, 'calculator_pdf_generated'::text, 'calculator_pdf_error'::text, 'calculator_pdf_blocked'::text, 'calculator_play_clicked'::text])) AND (traffic_source IS NOT NULL) AND (traffic_source = ANY (ARRAY['direct_or_unknown'::text, 'facebook'::text, 'messenger'::text, 'instagram'::text, 'google'::text, 'tiktok'::text, 'quotegoapp'::text, 'other'::text, 'qa'::text])) AND (device_type IS NOT NULL) AND (device_type = ANY (ARRAY['desktop'::text, 'mobile'::text, 'tablet'::text])) AND ((utm_source IS NULL) OR (utm_source = ANY (ARRAY['facebook'::text, 'messenger'::text, 'instagram'::text, 'google'::text, 'tiktok'::text, 'quotegoapp'::text, 'qa'::text, 'other'::text]))) AND ((utm_medium IS NULL) OR (utm_medium = ANY (ARRAY['social'::text, 'organic'::text, 'paid'::text, 'cpc'::text, 'paid_social'::text, 'referral'::text, 'messenger'::text, 'kalkulator-brukarza'::text, 'kalkulator-glazurnika'::text, 'kalkulator-remontow'::text, 'test'::text, 'other'::text]))) AND ((utm_campaign IS NULL) OR (utm_campaign = ANY (ARRAY['kalkulator_brukarza'::text, 'kalkulator_glazurnika'::text, 'kalkulator_remontow'::text, 'calculator_qa'::text, 'quotego'::text, 'other'::text]))))))
    or
    (event in ('qr_landing_opened', 'qr_test_landing_opened', 'qr_brukarz_opened', 'qr_test_brukarz_opened', 'qr_ogrodzenia_opened', 'qr_test_ogrodzenia_opened', 'qr_glazurnik_opened', 'qr_test_glazurnik_opened', 'qr_remonty_opened', 'qr_test_remonty_opened')
      and event_id is not null and session_id is not null and industry is null
      and traffic_source is not distinct from 'expertbud'
      and utm_source is not distinct from 'expertbud'
      and utm_medium is not distinct from 'qr'
      and utm_campaign is not distinct from 'kalkulatory-qr'
      and coalesce(device_type in ('desktop','mobile','tablet'), false))
  );
alter table public.demo_quote_events drop constraint demo_quote_events_calculator_metadata_check;
alter table public.demo_quote_events rename constraint demo_quote_events_calculator_metadata_expertbud_check to demo_quote_events_calculator_metadata_check;
