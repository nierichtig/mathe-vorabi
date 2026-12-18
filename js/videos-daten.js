// Erklärvideos zu den Lernpfad-Einheiten (YouTube, eingebettet über youtube-nocookie.com).
// Schlüssel = Einheit-ID aus js/lernpfad-daten.js. Ein Video gibt einmal XP: ab 80 % gesehen plus richtige Kontrollfrage.
// Neue Videos: hier eintragen UND in supabase/08-gedankenstriche.sql (Tabelle videos) ergänzen.
window.VIDEOS = {
  "funktionsklassen": [
    {
      "id": "Ujvec6wDr64",
      "titel": "Ganzrationale Funktionen, Übersicht",
      "kanal": "Daniel Jung",
      "sekunden": 247
    },
    {
      "id": "0tsv-OfsZNY",
      "titel": "Symmetrie von Funktionen untersuchen",
      "kanal": "MathemaTrick",
      "sekunden": 643
    }
  ],
  "kurvenscharen": [
    {
      "id": "jCjDEUVtDfs",
      "titel": "Was ist eine Funktionsschar?",
      "kanal": "Daniel Jung",
      "sekunden": 237
    },
    {
      "id": "PkkOMAYIgYo",
      "titel": "Nullstellen einer Kurvenschar berechnen",
      "kanal": "MathemaTrick",
      "sekunden": 660
    }
  ],
  "grenzwerte": [
    {
      "id": "AFiOJfQDs6E",
      "titel": "Grenzwert an einer Stelle anschaulich",
      "kanal": "Daniel Jung",
      "sekunden": 214
    },
    {
      "id": "8aUoOAHbBrk",
      "titel": "Stetigkeit, Übersicht",
      "kanal": "Daniel Jung",
      "sekunden": 277
    },
    {
      "id": "sjhwB-MmghY",
      "titel": "Verhalten im Unendlichen",
      "kanal": "MathemaTrick",
      "sekunden": 603
    }
  ],
  "ableitung": [
    {
      "id": "bOYroVaQEc0",
      "titel": "Momentane und durchschnittliche Änderungsrate",
      "kanal": "Daniel Jung",
      "sekunden": 389
    },
    {
      "id": "FO3MZrCR97g",
      "titel": "Ableitung mit der h-Methode",
      "kanal": "MathemaTrick",
      "sekunden": 617
    }
  ],
  "tangenten": [
    {
      "id": "bvY7K41u1Yc",
      "titel": "Tangentengleichung aufstellen",
      "kanal": "Daniel Jung",
      "sekunden": 300
    },
    {
      "id": "RV557UlCkFk",
      "titel": "Normalengleichung aufstellen",
      "kanal": "MathemaTrick",
      "sekunden": 344
    }
  ],
  "kurvendiskussion": [
    {
      "id": "8dAtL1LFduc",
      "titel": "Kurvendiskussion, Übersicht",
      "kanal": "Daniel Jung",
      "sekunden": 303
    },
    {
      "id": "0F0CeyAbpmA",
      "titel": "Vollständige Kurvendiskussion einer ganzrationalen Funktion",
      "kanal": "MathemaTrick",
      "sekunden": 1203
    }
  ],
  "rekonstruktion": [
    {
      "id": "Taap7U4SkJI",
      "titel": "Steckbriefaufgabe, Beispiel",
      "kanal": "Daniel Jung",
      "sekunden": 263
    },
    {
      "id": "9V3H3ha-Cxo",
      "titel": "Extremwertproblem, Ablauf",
      "kanal": "Daniel Jung",
      "sekunden": 263
    },
    {
      "id": "hxQHWL2_0Hw",
      "titel": "Steckbriefaufgaben 3. Grades",
      "kanal": "MathemaTrick",
      "sekunden": 867
    }
  ],
  "integral": [
    {
      "id": "wQTOV2zqHFE",
      "titel": "Integralrechnung, Anfänge und Übersicht",
      "kanal": "Daniel Jung",
      "sekunden": 280
    },
    {
      "id": "0vdcvDg-Lkk",
      "titel": "Integralrechnung einfach erklärt",
      "kanal": "MathemaTrick",
      "sekunden": 566
    }
  ],
  "flaechen": [
    {
      "id": "XONmXtVVcr4",
      "titel": "Fläche zwischen Graphen",
      "kanal": "Daniel Jung",
      "sekunden": 365
    },
    {
      "id": "qT39IQ1l-cU",
      "titel": "Fläche zwischen 2 Graphen berechnen",
      "kanal": "MathemaTrick",
      "sekunden": 601
    }
  ],
  "bestaende": [
    {
      "id": "jYUvyVWy2MQ",
      "titel": "Bestand aus einer Änderungsrate ermitteln",
      "kanal": "Daniel Jung",
      "sekunden": 243
    }
  ],
  "rotation": [
    {
      "id": "IOTNqGcHT1g",
      "titel": "Rotationsvolumen",
      "kanal": "Daniel Jung",
      "sekunden": 157
    },
    {
      "id": "mk7PZfAmB1g",
      "titel": "Rotationskörper um die x-Achse",
      "kanal": "MathemaTrick",
      "sekunden": 579
    }
  ],
  "raum-vektoren": [
    {
      "id": "9C1OOlLng2Q",
      "titel": "Vektor, Definition",
      "kanal": "Daniel Jung",
      "sekunden": 175
    },
    {
      "id": "VqUCX1g2OTc",
      "titel": "Ortsvektor und Richtungsvektor",
      "kanal": "Daniel Jung",
      "sekunden": 143
    },
    {
      "id": "R4nJTT60zU8",
      "titel": "Grundlagen Vektoren",
      "kanal": "MathemaTrick",
      "sekunden": 1179
    }
  ],
  "geraden": [
    {
      "id": "YZ3Q7oRjDBw",
      "titel": "Parameterform einer Geraden",
      "kanal": "Daniel Jung",
      "sekunden": 248
    },
    {
      "id": "GYbf-kCRJJI",
      "titel": "Lage von 2 Geraden, Ablauf",
      "kanal": "Daniel Jung",
      "sekunden": 218
    },
    {
      "id": "S9m44EDVQ6M",
      "titel": "Lage von Geraden im Raum",
      "kanal": "MathemaTrick",
      "sekunden": 1008
    }
  ],
  "lineare-abhaengigkeit": [
    {
      "id": "TfxWfMhWKxQ",
      "titel": "Kollinear und komplanar",
      "kanal": "Daniel Jung",
      "sekunden": 147
    },
    {
      "id": "pLkde--khqs",
      "titel": "Vektoren linear abhängig oder unabhängig prüfen",
      "kanal": "MathemaTrick",
      "sekunden": 701
    }
  ],
  "zufallsgroessen": [
    {
      "id": "unwJSkloq8M",
      "titel": "Zufallsgröße und Wahrscheinlichkeitsverteilung",
      "kanal": "Daniel Jung",
      "sekunden": 244
    },
    {
      "id": "2hK6MuUY5lM",
      "titel": "Erwartungswert und Standardabweichung",
      "kanal": "Daniel Jung",
      "sekunden": 281
    },
    {
      "id": "h6oLhYTGCs0",
      "titel": "Faires Spiel, Erwartungswert",
      "kanal": "Daniel Jung",
      "sekunden": 330
    }
  ],
  "bernoulli": [
    {
      "id": "P7bYN2s-px0",
      "titel": "Bernoulli-Kette und Binomialkoeffizient",
      "kanal": "MathemaTrick",
      "sekunden": 229
    },
    {
      "id": "qRkUCU7oJ34",
      "titel": "Bernoulli-Formel",
      "kanal": "Daniel Jung",
      "sekunden": 402
    }
  ],
  "binomial": [
    {
      "id": "Han33kIlnnE",
      "titel": "Binomialverteilung, Beispiele",
      "kanal": "Daniel Jung",
      "sekunden": 410
    },
    {
      "id": "D0aHAmG3pQE",
      "titel": "Binomialverteilung, n und p gesucht",
      "kanal": "Daniel Jung",
      "sekunden": 296
    }
  ],
  "normalverteilung": [
    {
      "id": "_f1vgWUiavY",
      "titel": "Was ist die Normalverteilung?",
      "kanal": "Daniel Jung",
      "sekunden": 450
    },
    {
      "id": "khdJpwkmNf8",
      "titel": "Rechnen mit der Normalverteilung",
      "kanal": "Daniel Jung",
      "sekunden": 306
    }
  ]
};
