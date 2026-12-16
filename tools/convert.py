"""Führt alle NAL-Datendateien (OneDrive) zusammen und erzeugt Zeilen für die Tabelle items."""
import json, glob, sys
def merge(files):
    best, deleted = {}, {}
    for f in files:
        try: d = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        for k, v in (d.get('deleted') or {}).items(): deleted[k] = max(deleted.get(k, 0), v)
        for key, kind in (('team', 'team'), ('projects', 'project'), ('tasks', 'task')):
            for it in d.get(key) or []:
                cur = best.get((kind, it['id']))
                if not cur or (it.get('updatedAt') or 0) > (cur.get('updatedAt') or 0): best[(kind, it['id'])] = it
    rows = []
    for (kind, id_), it in best.items():
        # Beide -> Alle (alte Versionen)
        if kind == 'task' and it.get('assignee') == 'Beide': it['assignee'] = 'Alle'
        ts = int(it.get('updatedAt') or 1)
        dele = id_ in deleted and deleted[id_] >= ts
        rows.append({'kind': kind, 'id': id_, 'data': it, 'updated_at': max(ts, deleted.get(id_, 0)) if dele else ts, 'deleted': dele, 'updated_by': it.get('updatedBy')})
    return rows
def vault(files):
    hdr, recs = None, {}
    vs = []
    for f in files:
        try: d = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        if d.get('kind') == 'nal-tresor' and d.get('kdf'): vs.append(d)
    vs.sort(key=lambda d: d.get('createdAt') or 0)
    if not vs: return []
    h = vs[0]; rows = [{'kind': 'vault-header', 'id': 'header', 'data': {'kdf': h['kdf'], 'check': h['check'], 'createdAt': h.get('createdAt')}, 'updated_at': int(h.get('createdAt') or 1), 'deleted': False, 'updated_by': None}]
    for d in vs:
        if d['kdf']['salt'] != h['kdf']['salt']: continue
        for r in d.get('entries') or []:
            cur = recs.get(r['id'])
            if not cur or (r.get('updatedAt') or 0) > (cur.get('updatedAt') or 0): recs[r['id']] = r
    for r in recs.values(): rows.append({'kind': 'vault', 'id': r['id'], 'data': r, 'updated_at': int(r.get('updatedAt') or 1), 'deleted': bool(r.get('deleted')), 'updated_by': r.get('updatedBy')})
    return rows
if __name__ == '__main__':
    folder = sys.argv[1]
    rows = merge(sorted(glob.glob(folder + '/nl-portal-data*.json'))) + vault(sorted(glob.glob(folder + '/nal-tresor*.json')))
    json.dump(rows, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
    from collections import Counter
    print(Counter((r['kind'], r['deleted']) for r in rows))
