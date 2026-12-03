"""Graf tugas + cache + resume.
- Tiap tugas punya kunci = hash(input + kunci tugas yang jadi dependensinya). Kunci sama + output ada = dilewati (cache).
- State ditulis atomik setelah tiap perubahan status. Proses mati di tengah: tugas berstatus 'running' dianggap belum selesai.
- Output render ditulis ke *.part lalu di-rename, jadi berkas setengah jadi tidak pernah dianggap jadi.
- ENGINE_FAIL_AFTER=N: uji interupsi, proses berhenti paksa setelah N tugas benar-benar dikerjakan."""
import json, os, signal, time
from .util import EngineError, save_json, load_json, sha_obj, rel

class Task:
    def __init__(self, name, deps, inputs, run, outputs, order_only=()):
        """deps: harus selesai dulu. order_only: dependensi urutan saja, TIDAK ikut kunci cache
        (mis. validate: scene berubah tidak boleh membuat bundle/pack-sync dianggap kotor)."""
        self.name, self.deps, self.inputs, self.run, self.outputs, self.order_only = name, deps, inputs, run, outputs, set(order_only)
        self.key = None

class Runner:
    def __init__(self, eng_dir):
        self.dir = eng_dir
        self.state_p, self.log_p, self.lock_p = (os.path.join(eng_dir, n) for n in ("state.json", "run.log.jsonl", ".lock"))
        self.state = load_json(self.state_p) if os.path.exists(self.state_p) else {"tasks": {}, "runs": []}
        self.tasks, self.executed = {}, 0
    def add(self, t): self.tasks[t.name] = t; return t
    def log(self, ev, **kw):
        with open(self.log_p, "a") as f: f.write(json.dumps({"ts": round(time.time(), 3), "ev": ev, **kw}, ensure_ascii=False) + "\n")
    def save(self): save_json(self.state_p, self.state)
    # --- lock: satu proses per proyek; lock basi (pid mati) diambil alih dan dicatat
    def lock(self):
        if os.path.exists(self.lock_p):
            try: pid = int(open(self.lock_p).read().strip() or 0)
            except ValueError: pid = 0
            alive = False
            if pid:
                try: os.kill(pid, 0); alive = True
                except OSError: alive = False
            if alive and pid != os.getpid(): raise EngineError(f"proyek sedang diproses pid {pid} ({rel(self.lock_p)})")
            self.log("stale_lock", pid=pid)
        with open(self.lock_p, "w") as f: f.write(str(os.getpid()))
    def unlock(self):
        try: os.remove(self.lock_p)
        except FileNotFoundError: pass
    def order(self, targets=None):
        seen, out = set(), []
        def visit(n, stack=()):
            if n in stack: raise EngineError(f"siklus dependensi: {' -> '.join(stack + (n,))}")
            if n in seen: return
            if n not in self.tasks: raise EngineError(f"tugas tidak dikenal: {n}")
            for d in self.tasks[n].deps: visit(d, stack + (n,))
            seen.add(n); out.append(n)
        for n in targets or list(self.tasks): visit(n)
        return out
    def keys(self):
        for n in self.order():
            t = self.tasks[n]; t.key = sha_obj({"in": t.inputs, "deps": {d: self.tasks[d].key for d in t.deps if d not in t.order_only}})
    def is_fresh(self, t):
        st = self.state["tasks"].get(t.name)
        return bool(st and st.get("status") == "done" and st.get("key") == t.key and all(os.path.exists(o) for o in t.outputs))
    def plan(self, targets=None):
        self.keys()
        return [(n, "cache" if self.is_fresh(self.tasks[n]) else "run") for n in self.order(targets)]
    def run(self, targets=None, force=()):
        self.keys(); fail_after = int(os.environ.get("ENGINE_FAIL_AFTER", "0") or 0)
        run_rec = {"started": time.strftime("%Y-%m-%dT%H:%M:%S"), "pid": os.getpid(), "ran": [], "cached": []}
        self.state["runs"].append(run_rec); self.save(); self.log("run_start", targets=targets)
        for n in self.order(targets):
            t = self.tasks[n]
            if n not in force and self.is_fresh(t):
                run_rec["cached"].append(n); self.log("cache_hit", task=n); continue
            self.state["tasks"][n] = {"status": "running", "key": t.key, "started": time.time()}; self.save(); self.log("task_start", task=n)
            t0 = time.time()
            try: info = t.run() or {}
            except Exception as e:
                self.state["tasks"][n].update(status="failed", error=str(e)[:2000]); self.save(); self.log("task_fail", task=n, error=str(e)[:500]); raise
            secs = round(time.time() - t0, 2)
            self.state["tasks"][n] = {"status": "done", "key": t.key, "secs": secs, "finished": time.strftime("%Y-%m-%dT%H:%M:%S"), "outputs": [rel(o) for o in t.outputs], **info}
            run_rec["ran"].append(n); self.save(); self.log("task_done", task=n, secs=secs); self.executed += 1
            if fail_after and self.executed >= fail_after:
                self.log("injected_kill", after=n); os.kill(os.getpid(), signal.SIGKILL)   # mati keras, tanpa cleanup (meniru crash nyata)
        run_rec["finished"] = time.strftime("%Y-%m-%dT%H:%M:%S"); self.save(); self.log("run_done", ran=len(run_rec["ran"]), cached=len(run_rec["cached"]))
        return run_rec
