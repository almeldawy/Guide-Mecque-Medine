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
open(p, 'w', encoding='utf-8').write(s)
print(s)
