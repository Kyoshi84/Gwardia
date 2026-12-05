/* Ustawienia rankingu.
   api — adres Workera Cloudflare (baza D1), np. 'https://carroburg-ranking.TWOJA-NAZWA.workers.dev'.
         Gdy jest wpisany, gra korzysta z Cloudflare. Gdy pusty — ze starej bazy Supabase poniżej.
   url/key — Supabase (zapasowo, do czasu przenosin). Klucz „publishable” pozwala tylko czytać
         ranking i dopisywać wyniki (RLS). Nigdy nie wpisuj tu klucza secret. */
window.RANKING_CONFIG = {
  api: 'https://carroburg-ranking.janmejor84.workers.dev',
  url: 'https://vvlwaxuxpwidejnvapkq.supabase.co',
  key: 'sb_publishable_BVRQ5ywySoYSb9AlQlDKJg_462ruMZF',
  table: 'ranking',
  limit: 20,
};
