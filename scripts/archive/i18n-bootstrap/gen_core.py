"""Emit the shared-namespace locale JSON from the Python sources."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from core_common import COMMON
from core_screens import AUTH, HOME, NOTIFICATIONS

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'i18n', 'locales')
for ns, table in {'common': COMMON, 'auth': AUTH, 'home': HOME, 'notifications': NOTIFICATIONS}.items():
    for lng, data in table.items():
        os.makedirs(os.path.join(ROOT, lng), exist_ok=True)
        with open(os.path.join(ROOT, lng, f'{ns}.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write('\n')
print('wrote common/auth/home/notifications for', ', '.join(COMMON.keys()))
