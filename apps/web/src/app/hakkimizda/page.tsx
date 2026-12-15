import Link from "next/link";
import { Icon, resolveCommitteeIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { getCommittees } from "@/lib/api/community";

export const metadata = {
  title: "Hakkımızda",
  description:
    "Van YYÜ Teknoloji Topluluğu misyonu, yönetim yapısı ve aktif komiteleri.",
};

export default async function AboutPage() {
  const committees = await getCommittees();

  return (
    <main id="main-content" className="listing">
      <Reveal variant="up">
        <PageHeader
          eyebrow="Kurumsal"
          icon="compass"
          title="Hakkımızda & Komiteler"
          description="Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu; öğrencilerin yazılım, tasarım, veri bilimi ve girişimcilik alanlarında birlikte öğrenip proje ürettiği açık kaynak odaklı bir öğrenci topluluğudur."
        />
      </Reveal>

      <section className="section-block" aria-labelledby="mission-heading">
        <Reveal variant="up">
          <div className="section-title">
            <div className="section-title__group">
              <small>TOPLULUK KÜLTÜRÜ</small>
              <h2 id="mission-heading">Misyon &amp; Yönetim Yapısı</h2>
            </div>
          </div>
        </Reveal>

        <div className="info-grid">
          <Reveal delay={0} variant="up">
            <article className="info-card">
              <div className="card-head">
                <span className="card-icon">
                  <Icon name="compass" size={20} />
                </span>
                <span className="badge">Misyonumuz</span>
              </div>
              <h3>Birlikte Öğren, Birlikte Üret</h3>
              <p>
                Üniversite öğrencilerini gerçek ekip çalışması, modern yazılım
                araçları ve kampüs içi etkinliklerle sektöre hazırlamak.
              </p>
            </article>
          </Reveal>

          <Reveal delay={90} variant="up">
            <article className="info-card">
              <div className="card-head">
                <span className="card-icon card-icon--electric">
                  <Icon name="shield" size={20} />
                </span>
                <span className="badge">Yönetim Kurulu</span>
              </div>
              <h3>Şeffaf ve Katılımcı Yapı</h3>
              <p>
                Topluluk faaliyetleri Yönetim Kurulu ve komite liderleri
                tarafından ortak hedefler doğrultusunda koordine edilir.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="section-block" aria-labelledby="committees-heading">
        <Reveal variant="up">
          <div className="section-title">
            <div className="section-title__group">
              <small>UZMANLIK EKİPLERİ</small>
              <h2 id="committees-heading">Aktif Komiteler</h2>
            </div>
            <span className="badge badge--neutral">
              {committees.length} aktif komite
            </span>
          </div>
        </Reveal>

        <div className="info-grid">
          {committees.map((committee, index) => (
            <Reveal
              key={committee.id}
              delay={Math.min(index * 80, 320)}
              variant="up"
            >
              <article className="info-card">
                <div className="card-head">
                  <span
                    className={`card-icon${index % 2 === 1 ? " card-icon--electric" : ""}`}
                  >
                    <Icon
                      name={resolveCommitteeIcon(committee.iconName)}
                      size={20}
                    />
                  </span>
                  <span className="badge badge--neutral">{committee.slug}</span>
                </div>
                <h3>{committee.name}</h3>
                <p>{committee.description}</p>
                {committee.lead && (
                  <div className="info-card__footer">
                    <span className="meta-inline">
                      <Icon name="users" size={15} />
                      <span>Sorumlu: {committee.lead.fullName}</span>
                    </span>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-block" aria-labelledby="about-cta-title">
        <Reveal variant="scale">
          <div className="cta-banner">
            <div>
              <small>SEN DE ARAMIZA KATIL</small>
              <h2 id="about-cta-title">
                İlgi alanına uygun komitede yerini al
              </h2>
              <p>
                Tüm bölümlerden Van YYÜ öğrencilerine açık; proje geliştirerek
                birlikte öğrenmek için hemen başvur.
              </p>
            </div>
            <Link className="action" href="/basvuru">
              <span>Komite veya Üyelik Başvurusu Yap</span>
              <Icon name="arrow-up-right" size={16} className="icon-arrow" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
