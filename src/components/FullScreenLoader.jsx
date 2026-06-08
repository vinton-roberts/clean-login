// Reusable loading screen shown while auth state or route access is resolving.
// Shared loading state used while auth is still resolving.

export default function FullScreenLoader({ label = "Loading..." }) {
  return (
    <div className="page-loader">
      <div className="page-loader__card">
        <p className="eyebrow">Please wait</p>
        <h2>{label}</h2>
      </div>
    </div>
  );
}
