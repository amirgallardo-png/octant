# OCTANT — observatoire des benchmarks IA

**Adresse : https://amirgallardo-png.github.io/octant/** (appli installable sur Android : Chrome → ⋮ → « Installer l'application »).

- Les données viennent de l'**Observatoire d'ODIN** (Agent 39), publiées **chiffrées** par la Passerelle mobile
  (Agent 26) à `https://odin-mobile.github.io/octant.chiffre.json` (AES-256-GCM, clé dérivée d'une phrase secrète par
  PBKDF2-SHA-256). Sans la phrase, elles sont illisibles. La phrase est demandée une fois et reste sur le téléphone.
- Seules les valeurs **comparables** (même protocole) sont publiées ; aucun score composite n'est calculé sur le PC :
  l'« Indice Octant » est calculé dans la page, sa formule y est écrite. À vérifier sur ta vraie tâche : un classement
  ne remplace pas un essai.
- Pourquoi un site à part (ODIN 5.15.1) : sous `odin-mobile.github.io/octant/`, l'appli ODIN Mobile installée captait
  le lien et ouvrait OCTANT dans sa propre fenêtre ; ici, OCTANT s'installe comme une appli distincte.
- Sécurité : Content-Security-Policy stricte (scripts du site seulement ; une seule connexion externe : le site des
  données) ; aucune clé d'IA ; aucune autre adresse contactée. Hors ligne : la dernière version reçue reste affichée.

Licences : Three.js r128 — MIT (`vendor/LICENSE-three.txt`) ; JetBrains Mono, Manrope, Unbounded — SIL Open Font
License 1.1 (`fonts/OFL-*.txt`). `crypto-odin.js` est une copie de celui d'ODIN Mobile.
