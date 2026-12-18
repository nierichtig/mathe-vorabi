// Supabase-Zugang. Beides findest du im Supabase-Dashboard unter
// Project Settings > API Keys (bzw. Data API für die URL).
// Der "publishable" Schlüssel ist öffentlich und gehört in den Code.
// Den "secret" oder "service_role" Schlüssel NIE hier eintragen.
// Online kommt das Vorabi-Datum aus der Tabelle kurs_einstellungen (siehe SETUP.md).
// Bleiben die Felder leer, läuft die App im lokalen Modus (Speicher nur im Browser).
window.MATHE_CONFIG = {
  supabaseUrl: "https://rfpmjcbotfoymbbtmoxf.supabase.co",
  supabaseKey: "sb_publishable_2KdXTyfBu9B_vs3CkN1QAw_Sn3HFk-z"
};
