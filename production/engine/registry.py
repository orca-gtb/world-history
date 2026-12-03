"""Registry aset: gabungan aset semua pack yang dimuat episode + aset lokal episode.
Referensi aset di scene memakai '<pack>:<id>' (mis. 'ww2:t34_43')."""
from .util import EngineError
from .profiles import CORE_PROFILES

ASSET_REQUIRED = ["id", "name", "kind", "renderer", "version", "profiles", "components", "provenance", "license"]
LICENSE_OK = {"owned", "public-domain", "cc0", "licensed"}   # boleh dipakai di render final
LICENSE_ALL = LICENSE_OK | {"unknown", "restricted"}

class Registry:
    def __init__(self, packs, local_assets=None):
        self.assets, self.profiles, self.problems = {}, dict(CORE_PROFILES), []
        for pk in packs:
            for pid, pr in pk.profiles().items():
                key = pid if pid not in self.profiles else f"{pk.id}.{pid}"
                if pid in self.profiles: self.problems.append(f"profil '{pid}' bentrok dengan profil yang ada; didaftarkan sebagai '{key}'")
                self.profiles[key] = {**pr, "pack": pk.id}
            for a in pk.assets(): self._add(pk.id, a)
        for a in local_assets or []: self._add("episode", a)
    def _add(self, ns, a):
        miss = [k for k in ASSET_REQUIRED if k not in a]
        if miss: self.problems.append(f"aset {ns}:{a.get('id','?')} kurang kolom {miss}"); return
        lic = a["license"].get("status")
        if lic not in LICENSE_ALL: self.problems.append(f"aset {ns}:{a['id']} status lisensi tidak sah: {lic!r}")
        key = f"{ns}:{a['id']}"
        if key in self.assets: self.problems.append(f"aset ganda {key}")
        self.assets[key] = {**a, "ref": key, "pack": ns}
    def get(self, ref):
        if ref not in self.assets: raise EngineError(f"aset tidak terdaftar: {ref}")
        return self.assets[ref]
    def validate_profiles(self):
        for ref, a in self.assets.items():
            for p in a["profiles"]:
                if p not in self.profiles: self.problems.append(f"aset {ref} menyebut profil '{p}' yang tidak ada")
        return self.problems
