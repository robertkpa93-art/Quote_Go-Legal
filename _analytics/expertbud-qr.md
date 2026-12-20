# Stały adres kodu QR dla Expertbud

Adres publiczny: https://www.quotegoapp.pl/kalkulatory  
Adres do nadruku: https://www.quotegoapp.pl/kalkulatory?utm_source=expertbud&utm_medium=qr&utm_campaign=kalkulatory-qr

Adres jest częścią nadruku fizycznego. Nie usuwać ani nie zmieniać tej ścieżki.
Cloudflare Pages podaje `kalkulatory.html` pod `/kalkulatory`. W przypadku przenosin zostawić
na starym adresie działającą stronę lub przekierowanie zachowujące query string
(w tym trzy parametry UTM). Sprawdzić przekierowanie na żywo przed odłączeniem starego hostingu.

Kafelki przekazują wyłącznie UTM (plus znacznik wydzielonego testu QR). Każdy kalkulator zapisuje otwarcie
po dotarciu na stronę. Ponowne otwarcie strony jest kolejnym wejściem, nie unikalną osobą ani odczytem aparatu.
Zdarzenia z `qr_test_` służą wyłącznie do odbioru i nie wchodzą do statystyk handlowych.

Raport (tylko do odczytu, w projekcie Supabase strony):

```sql
select (created_at at time zone 'Europe/Warsaw')::date as dzien,
       event, count(*) as otwarcia
from public.demo_quote_events
where utm_source = 'expertbud' and utm_medium = 'qr' and utm_campaign = 'kalkulatory-qr'
  and event in ('qr_landing_opened', 'qr_brukarz_opened', 'qr_ogrodzenia_opened',
                'qr_glazurnik_opened', 'qr_remonty_opened')
group by 1,2 order by 1 desc,2;
```

Przed wydrukiem przeskanować próbkę kodu i sprawdzić cztery kalkulatory z tymi samymi UTM.
