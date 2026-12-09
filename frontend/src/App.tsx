import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { api, ApiError, type Dashboard, type Floor, type Session } from "./api";

const OccupancyChart = lazy(() => import("./OccupancyChart"));

type Credentials = { token: string; user: Session };

export function App() {
  const [credentials, setCredentials] = useState<Credentials>();
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSigningIn(true);
    try {
      const { access } = await api<{ access: string }>("/token/", undefined, {
        method: "POST",
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
      });
      const user = await api<Session>("/session/", access);
      setCredentials({ token: access, user });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setSigningIn(false);
    }
  }

  if (credentials) {
    return <Warehouse credentials={credentials} onSignOut={() => setCredentials(undefined)} />;
  }

  return <main className="sign-in">
    <form onSubmit={signIn}>
      <h1>StockPilot</h1>
      <label>Username <input name="username" autoComplete="username" required /></label>
      <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={signingIn}>{signingIn ? "Signing in…" : "Sign in"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  </main>;
}

function Warehouse({ credentials, onSignOut }: { credentials: Credentials; onSignOut: () => void }) {
  const { token, user } = credentials;
  const canEdit = user.role !== "auditor";
  const canSeeDashboard = user.role !== "technician";
  const [floor, setFloor] = useState<Floor>();
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [selected, setSelected] = useState("");
  const [pollError, setPollError] = useState("");
  const [operationError, setOperationError] = useState("");
  const [operationStatus, setOperationStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const location = floor?.locations.find(({ code }) => code === selected);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    const { signal } = controller;
    async function poll() {
      try {
        const [nextFloor, nextDashboard] = await Promise.all([
          api<Floor>("/floor/", token, { signal }),
          canSeeDashboard ? api<Dashboard>("/dashboard/", token, { signal }) : undefined,
        ]);
        if (signal.aborted) return;
        setFloor(nextFloor);
        setDashboard(nextDashboard);
        setPollError("");
      } catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          onSignOut();
          return;
        }
        setPollError("Warehouse data could not be refreshed. Retrying…");
      }
      if (!signal.aborted) timer = setTimeout(poll, 4000);
    }
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [token, canSeeDashboard, onSignOut, refresh]);

  async function movePallet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!location || busy) return;
    const form = new FormData(event.currentTarget);
    const unloading = Boolean(location.pallet);
    setOperationError("");
    setOperationStatus("");
    setBusy(true);
    try {
      await (unloading
        ? api(`/pallets/${location.code}/`, token, { method: "DELETE" })
        : api("/pallets/", token, {
            method: "POST",
            body: JSON.stringify({
              location: location.code, number: form.get("number"),
              barcode: form.get("barcode"), quantity: Number(form.get("quantity")),
            }),
          }));
      setOperationStatus(unloading ? `Pallet unloaded from ${location.code}.` : `Pallet loaded into ${location.code}.`);
      setSelected("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSignOut();
      else setOperationError(error instanceof Error ? error.message : "Stock operation failed.");
    } finally {
      setRefresh((previous) => previous + 1);
      setBusy(false);
    }
  }

  return <>
    <header>
      <h1>StockPilot</h1>
      <div className="account">
        <span>{user.username} · {user.role}</span>
        {user.can_manage_users && <a href={adminUrl()} target="_blank" rel="noreferrer">Manage users</a>}
        <button className="secondary" onClick={onSignOut}>Sign out</button>
      </div>
    </header>
    <main className="warehouse">
      {pollError && <p role="alert">{pollError}</p>}
      {operationStatus && <p className="status" role="status">{operationStatus}</p>}
      <div className="floor-layout">
        <section>
          <h2>Warehouse floor</h2>
          <p>{floor?.shuttle
            ? `${floor.shuttle.identifier} · ${floor.shuttle.status} · ${floor.shuttle.battery}% battery`
            : "Shuttle status unavailable"}</p>
          {floor ? <div className="grid" aria-label="Warehouse locations">
            {floor.locations.map(({ code, transfer, pallet }) => {
              const state = transfer ? "Transfer" : pallet ? "Occupied" : "Free";
              return <button key={code} className={state.toLowerCase()} aria-pressed={code === selected}
                disabled={busy} onClick={() => {
                  setSelected(code);
                  setOperationError("");
                  setOperationStatus("");
                }}>
                <strong>{code}</strong><span>{state}</span>
              </button>;
            })}
          </div> : <p>Loading warehouse locations…</p>}
        </section>
        {location && <section aria-label="Selected location">
          <h2>Location {location.code}</h2>
          {location.transfer ? <p>Pallet transfer point</p> : location.pallet ? <dl>
            <dt>Pallet number</dt><dd>{location.pallet.number}</dd>
            <dt>Barcode</dt><dd>{location.pallet.barcode}</dd>
            <dt>Quantity</dt><dd>{location.pallet.quantity}</dd>
          </dl> : <p>Empty storage slot</p>}
          {canEdit && !location.transfer && <form onSubmit={movePallet} key={location.code}>
            {!location.pallet && <>
              <label>Pallet number <input name="number" maxLength={64} required /></label>
              <label>Barcode <input name="barcode" maxLength={64} required /></label>
              <label>Quantity <input name="quantity" type="number" min={1} max={2147483647} step={1} required /></label>
            </>}
            <button disabled={busy}>{location.pallet ? "Unload pallet" : "Load pallet"}</button>
          </form>}
          {operationError && <p role="alert">{operationError}</p>}
        </section>}
      </div>
      {dashboard && <section className="dashboard">
        <h2>Occupancy</h2>
        <p>{dashboard.occupied} occupied · {dashboard.free} free</p>
        <h3>Daily demo snapshots</h3>
        <Suspense fallback={<p>Loading snapshots…</p>}>
          <OccupancyChart history={dashboard.history} />
        </Suspense>
      </section>}
    </main>
  </>;
}

function adminUrl() {
  const url = new URL(import.meta.env.VITE_API_BASE_URL, window.location.origin);
  return new URL("../admin/", url.href.replace(/\/?$/, "/")).href;
}
