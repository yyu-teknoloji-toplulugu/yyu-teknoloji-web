import Link from "next/link";
import { getCommittees } from "@/lib/api/community";

export const metadata = {
  title: "Hakkımızda",
  description:
    "Van YYÜ Teknoloji Topluluğu misyonu, yönetim yapısı ve aktif komiteleri.",
};

export default async function AboutPage() {
  const committees = await getCommittees();

  return (
    <main className="listing">
      <small className="yyu-stagger yyu-stagger-1">Kurumsal</small>
      <h1 className="yyu-stagger yyu-stagger-2">Hakkımızda &amp; Komiteler</h1>
      <p className="yyu-stagger yyu-stagger-3">
        Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu; öğrencilerin yazılım,
        tasarım, veri bilimi ve girişimcilik alanlarında birlikte öğrenip proje
        ürettiği açık kaynak odaklı bir öğrenci topluluğudur.
      </p>

      <section className="section-block">
        <div className="section-title">
          <h2>Misyon &amp; Yönetim Yapısı</h2>
          <small>Topluluk</small>
        </div>
        <div className="info-grid">
          <article className="info-card">
            <span className="badge">Misyonumuz</span>
            <h3>Birlikte Öğren, Birlikte Üret</h3>
            <p>
              Üniversite öğrencilerini gerçek ekip çalışması, modern yazılım
              araçları ve kampüs içi etkinliklerle sektöre hazırlamak.
            </p>
          </article>
          <article className="info-card">
            <span className="badge">Yönetim Kurulu</span>
            <h3>Şeffaf ve Katılımcı Yapı</h3>
            <p>
              Topluluk faaliyetleri Yönetim Kurulu ve komite liderleri
              tarafından ortak hedefler doğrultusunda koordine edilir.
            </p>
          </article>
        </div>
      </section>

      <section className="section-block" id="komiteler">
        <div className="section-title">
          <h2>Aktif Komiteler</h2>
          <small>{committees.length} komite</small>
        </div>
        <div className="info-grid">
          {committees.map((committee) => (
            <article className="info-card" key={committee.id}>
              <span className="badge">{committee.slug}</span>
              <h3>{committee.name}</h3>
              <p>{committee.description}</p>
              {committee.lead && (
                <small>Sorumlu: {committee.lead.fullName}</small>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="section-block">
        <Link className="action" href="/basvuru">
          Komite veya Üyelik Başvurusu Yap ↗
        </Link>
      </section>
    </main>
  );
}
