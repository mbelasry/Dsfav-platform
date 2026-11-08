# DSFAV Device Protocol Specification (Hardware Track H3 / Milestone M1)

Ce document fige le protocole de communication bidirectionnel entre le dispositif portable DSFAV (ESP32-C3), le serveur API NestJS (`/ws/device/{deviceId}` et `PUT /measurements/{id}/raw`), et l'application web Next.js (`/ws/capture/{measurementId}`).

Aide à la décision uniquement : la décision d’un examen écho-Doppler reste médicale.

---

## 1. Vue d'ensemble

Les signaux produits par le simulateur sont tous synthétiques. Ils servent aux démonstrations et aux essais techniques; aucune revendication clinique ne découle de ces signaux.

Le flux d'acquisition s'exécute en deux étapes pour garantir qu'aucune donnée n'est perdue en cas d'interruption réseau :
1. **Initialisation & Streaming live** : WebSocket JSON texte bidirectionnel pour le retour d'état en temps réel (appui, mouvement, batterie, prévisualisation du signal).
2. **Transfert du signal brut** : Upload HTTP binaire (`application/octet-stream`) une fois la capture de 25 s terminée.

```
+--------------------+        WebSocket (JSON)         +--------------------+        WebSocket (JSON)         +--------------------+
| Dispositif DSFAV   | <----------------------------> | API NestJS Relay   | <----------------------------> | Tablette Infirmier |
| (ESP32-C3)         |   /ws/device/{deviceId}        |                    |   /ws/capture/{measId}     | (Next.js)          |
+--------------------+                                +--------------------+                                +--------------------+
          |                                                     ^
          |             HTTP PUT /measurements/{id}/raw        |
          +-----------------------------------------------------+
                          (Binary int16 stream)
```

---

## 2. Canal WebSocket Dispositif (`/ws/device/{deviceId}`)

Trames textuelles encodées en UTF-8 JSON.

### 2.1 Authentification & Handshake (`hello`)
À la connexion, le dispositif envoie sa déclaration d'identité :

```json
{
  "type": "hello",
  "deviceId": "dev-01-001",
  "serialNumber": "DSFAV-UNIT-01",
  "fw": "1.0.4",
  "battery": 95,
  "token": "hashed-or-plain-dev-token"
}
```

Réponse du serveur API NestJS :
```json
{
  "type": "helloAck",
  "status": "READY",
  "serverTime": "2026-11-07T14:00:00.000Z",
  "config": {
    "pressureMinKpa": 2.5,
    "pressureLowKpa": 3.0,
    "pressureHighKpa": 8.5,
    "pressureMaxKpa": 9.0,
    "motionThresholdG": 0.08
  }
}
```

### 2.2 Télémétrie continue à 10 Hz (`telemetry`)
Émise continuellement par le dispositif dès qu'il est en contact ou en attente :

```json
{
  "type": "telemetry",
  "pressureKpa": 5.4,
  "battery": 94,
  "motionG": 0.021,
  "timestamp": 1794060000100
}
```

### 2.3 Prévisualisation signal à 25 Hz (`preview`)
Sous-échantillonnage temps réel pour l'oscilloscope sur la tablette :
- `adxl` : 40 points ADXL355 (1000 Hz / 25 Hz)
- `lis` : 8 points LIS2DW12 (200 Hz / 25 Hz)

```json
{
  "type": "preview",
  "adxl": [12, 45, 89, 120, 95, 60, ...],
  "lis": [2, 3, 2, 4, 3, 2, 1, 2],
  "timestamp": 1794060000100
}
```

### 2.4 Contrôle de capture (`captureStart` & `captureDone`)

Ordre de démarrage envoyé par le serveur (déclenché par l'infirmier sur la tablette) :
```json
{
  "type": "captureStart",
  "measurementId": "b8f5e1a2-1234-4567-89ab-cdef01234567"
}
```

Notification de fin d'enregistrement émise par le dispositif :
```json
{
  "type": "captureDone",
  "measurementId": "b8f5e1a2-1234-4567-89ab-cdef01234567"
}
```

---

## 3. Canal WebSocket Tablette (`/ws/capture/{measurementId}`)

L'application web souscrit à la capture en cours. Le serveur relaie la télémétrie, la prévisualisation et l'état calculé de la porte de qualité :

```json
{
  "type": "stateUpdate",
  "measurementId": "b8f5e1a2-1234-4567-89ab-cdef01234567",
  "elapsedSec": 14.5,
  "cleanDurationSec": 13.8,
  "pressureKpa": 5.6,
  "pressureZone": "RECOMMENDED",
  "motionArtifact": false,
  "repositionAttempts": 1,
  "batteryPct": 94
}
```

---

## 4. Protocole d'upload binaire brut (`PUT /measurements/{id}/raw`)

Le flux binaire brut est envoyé en `application/octet-stream`. Il évite le gonflement JSON (180 Ko au lieu de 1,5 Mo).

### 4.1 En-tête binaire (Little-Endian, 18 octets fixes)

L'en-tête binaire standardisé spécifié dans le contrat et le cahier des charges :

| Offset (octets) | Taille | Type | Description | Valeur canonique |
|---|---|---|---|---|
| 0 | 4 | ASCII | Magic Bytes | `"DSFV"` (0x44, 0x53, 0x46, 0x56) |
| 4 | 2 | uint16 | Version de protocole | `1` |
| 6 | 2 | uint16 | Fréquence ADXL355 (`fsAdxl`) (Hz) | `1000` |
| 8 | 2 | uint16 | Fréquence LIS2DW12 (`fsLis`) (Hz) | `200` |
| 10 | 4 | uint32 | Nombre d'échantillons ADXL (`nAdxl`) | `25000` (pour 25 s) |
| 14 | 4 | uint32 | Nombre d'échantillons LIS (`nLis`) | `5000` (pour 25 s) |

Total taille en-tête fixe : **18 octets** (offsets 0 à 17).

### 4.2 Corps des données

Immédiatement après l'en-tête fixe de 18 octets, les données brutes sont disposées séquentiellement :

1. **ADXL355 (Thrill FAV)** :
   - Offset : 18
   - Format : entiers signés 16 bits little-endian (int16 LE), entrelacés `[X0, Y0, Z0, X1, Y1, Z1, ...]`.
   - Nombre d'échantillons : `nAdxl` triplets (soit `nAdxl * 3` entiers int16).
   - Taille : `nAdxl * 3 * 2` octets (ex: 25 000 * 6 = 150 000 octets pour 25 s).
   - Échelle : 1 LSB = 1/16384 g (~61 µg/LSB).

2. **LIS2DW12 (Mouvements parasites du bras)** :
   - Offset : `18 + (nAdxl * 6)` (ex: 150 018 pour 25 s).
   - Format : entiers signés 16 bits little-endian (int16 LE), entrelacés `[X0, Y0, Z0, X1, Y1, Z1, ...]`.
   - Nombre d'échantillons : `nLis` triplets (soit `nLis * 3` entiers int16).
   - Taille : `nLis * 3 * 2` octets (ex: 5 000 * 6 = 30 000 octets pour 25 s).
   - Échelle : 1 LSB = 1/1024 g (~0.98 mg/LSB).

3. **Capteur d'appui FSR (Pression)** :
   - Offset : `18 + (nAdxl * 6) + (nLis * 6)` (ex: 180 018 pour 25 s).
   - Fréquence : 10 Hz continu.
   - Nombre d'échantillons : `(nAdxl * 10) / fsAdxl` échantillons (ex: 25 000 * 10 / 1000 = 250 échantillons pour 25 s).
   - Taille : `((nAdxl * 10) / fsAdxl) * 2` octets (ex: 250 * 2 = 500 octets pour 25 s).
   - Format : entiers signés 16 bits little-endian (int16 LE) en centi-kPa (1 LSB = 0.01 kPa, ex: 540 = 5.40 kPa).

Poids total d'une session de 25 s : 18 + 150 000 + 30 000 + 500 = **180 518 octets (~180,5 Ko)**.

---

## 5. Règles de validation et de rejet

- **Pression** :
  - < 2.5 kPa : Appui insuffisant (capture refusée ou seconde invalidée).
  - 2.5 à 3.0 kPa : Appui faible toléré (ambre).
  - 3.0 à 8.5 kPa : Appui optimal recommandé (vert).
  - 8.5 à 9.0 kPa : Appui fort toléré (ambre).
  - > 9.0 kPa : Risque de compression de la FAV (capture bloquée).
- **Stabilité pression préalable** : 1.0 s continue dans la zone valide avant activation du démarrage.
- **Mouvement bras** : artefact dès que RMS LIS2DW12 > 0.08 g sur une fenêtre de 1 s (recouvrement 50%).
- **Porte de qualité globale** : rejet `REJECTED_QUALITY` si la durée propre (`cleanDurationSec`) < 12.0 s.
- **Tentatives** : max 3 repositionnements avant classement `non exploitable`.

---

## 6. Tampon hors-ligne et synchronisation

- Flash ESP32-C3 (partition 2 Mo) : conserve jusqu'à 8 sessions brutes complètes en tampon de sécurité.
- Quand le tampon atteint 8 sessions, toute nouvelle capture est bloquée jusqu'à synchronisation réussie (`POST /devices/sync`).
- La tablette (IndexedDB) conserve jusqu'à 50 sessions brutes non synchronisées en cas de rupture Wi-Fi prolongée.
- Chaque session porte un `idempotencyKey` UUID unique pour garantir qu'aucun doublon n'est créé lors du rejeu.
