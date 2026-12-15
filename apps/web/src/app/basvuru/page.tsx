import Link from "next/link";
import { ApplicationForm } from "@/components/applications/application-form";
import { Icon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { getCommittees } from "@/lib/api/community";

export const metadata = {
  title: "Üyelik ve Komite Başvurusu",
  description:
    "Van YYÜ Teknoloji Topluluğu üyelik ve aktif komite başvuru formu.",
};

export default async function ApplicationPage() {
  const committees = await getCommittees();

  return (
    <main id="main-content" className="listing">
      <Reveal variant="up">
        <PageHeader
          eyebrow="Topluluğa Katıl"
          icon="sparkles"
          title="Üyelik & Komite Başvurusu"
          description="Van YYÜ Teknoloji Topluluğu’na üye olmak veya aktif komitelerimizden birinde görev almak için aşağıdaki formu doldurabilirsin."
        />
      </Reveal>

      <div className="apply-layout">
        <Reveal delay={60} variant="up">
          <ApplicationForm committees={committees} />
        </Reveal>

        <Reveal delay={140} variant="up">
          <aside className="guide-panel" aria-label="Başvuru rehberi">
            <div className="card-head">
              <span className="card-icon card-icon--electric">
                <Icon name="compass" size={20} />
              </span>
              <span className="badge badge--neutral">Başvuru Rehberi</span>
            </div>
            <h2>Süreç Nasıl İşler?</h2>
            <ul className="guide-list">
              <li>
                <Icon name="check-circle" size={17} />
                <span>
                  Bölüm ve sınıf kısıtlaması yoktur; teknolojiye meraklı tüm Van
                  YYÜ öğrencileri başvurabilir.
                </span>
              </li>
              <li>
                <Icon name="check-circle" size={17} />
                <span>
                  Komite başvurularında seçtiğin alanın lideriyle kısa bir
                  tanışma ve yönlendirme yapılır.
                </span>
              </li>
              <li>
                <Icon name="check-circle" size={17} />
                <span>
                  Başvuru sonucun ve ilk topluluk buluşması daveti e-posta
                  adresine iletilir.
                </span>
              </li>
            </ul>
            <Link className="section-link" href="/hakkimizda">
              <span>Aktif komiteleri yakından incele</span>
              <Icon
                name="arrow-right"
                size={15}
                className="icon-arrow icon-arrow--right"
              />
            </Link>
          </aside>
        </Reveal>
      </div>
    </main>
  );
}
