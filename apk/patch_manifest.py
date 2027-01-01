# Ajoute au manifeste Android les autorisations : internet (fonds de carte) et localisation (« Ma position »).
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
perms = ['android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE',
         'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.VIBRATE']
add = ''.join(f'    <uses-permission android:name="{x}" />\n' for x in perms if x not in s)
s = s.replace('    <application', add + '    <application', 1)
if 'android.hardware.location.gps' not in s:
    s = s.replace('    <application', '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n    <application', 1)
# Pas d'EmojiCompat : évite de dépendre du fournisseur de polices de Google Play
# (le système ferme l'application quand ce service redémarre).
if 'xmlns:tools' not in s:
    s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ', 1)
if 'EmojiCompatInitializer' not in s:
    s = s.replace('    </application>', '''        <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge">
            <meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove" />
        </provider>
    </application>''', 1)
open(p, 'w', encoding='utf-8').write(s)
print(s)
