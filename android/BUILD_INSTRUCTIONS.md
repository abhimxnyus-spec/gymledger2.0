# GymLedger Android App — Build Instructions

## Android Studio se APK build karo

### Step 1: Android Studio Download karo
https://developer.android.com/studio (free hai)

### Step 2: Project Open karo
1. Android Studio open karo
2. **"Open"** click karo
3. Yeh folder select karo:
   ```
   C:\Users\Yur's Preet\.gemini\antigravity-ide\scratch\GymLedger\android
   ```

### Step 3: Gradle Sync
- Android Studio automatically sync karega (internet chahiye pehli baar, ~5 min)
- Bottom pe "Sync successful" aaye tab aage badho

### Step 4: APK Build karo
- Top menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
- Ya shortcut: `Ctrl + F9`

### Step 5: APK milega yahan:
```
android\app\build\outputs\apk\debug\app-debug.apk
```

---

## App Features
| Screen | Kya hai |
|--------|---------|
| **Splash** | GymLedger logo animate hoga (scale + fade in, 2.5 sec) |
| **Login** | Phone + Password → gymledger.online API |
| **Dashboard** | Total members, Active, Expiring Soon, Expired, Today's Check-ins, Absent 7 days, Monthly Revenue |
| **Members List** | Expiring/Expired cards tap karne pe full list opens |

## API Used
- `POST https://gymledger.online/api/auth/login`
- `GET  https://gymledger.online/api/dashboard`
- `GET  https://gymledger.online/api/members?status=expired`
- `GET  https://gymledger.online/api/members?status=active&expiring_days=7`
