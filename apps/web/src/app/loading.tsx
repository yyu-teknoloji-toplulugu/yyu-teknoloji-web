export default function Loading() {
  return (
    <main id="main-content" className="state-box" aria-busy="true">
      <div className="state-card">
        <small>YÜKLENİYOR</small>
        <h2>Sayfa hazırlanıyor...</h2>
        <p>İçerikler getirilirken lütfen kısa bir süre bekleyin.</p>
        <div
          className="skeleton-bar"
          style={{ width: "100%", maxWidth: "24rem" }}
          aria-hidden="true"
        />
        <div
          className="skeleton-bar"
          style={{ width: "70%", maxWidth: "16rem" }}
          aria-hidden="true"
        />
      </div>
    </main>
  );
}
