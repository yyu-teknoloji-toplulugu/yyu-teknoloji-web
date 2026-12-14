import { ApplicationForm } from "@/components/applications/application-form";
import { getCommittees } from "@/lib/api/community";

export const metadata = {
  title: "Üyelik ve Komite Başvurusu",
  description:
    "Van YYÜ Teknoloji Topluluğu üyelik ve aktif komite başvuru formu.",
};

export default async function ApplicationPage() {
  const committees = await getCommittees();

  return (
    <main className="listing">
      <small>Topluluğa Katıl · Örnek Form</small>
      <h1>Üyelik &amp; Komite Başvurusu</h1>
      <p>
        Van YYÜ Teknoloji Topluluğu’na üye olmak veya aktif komitelerimizden
        birinde görev almak için aşağıdaki formu doldurabilirsin.
      </p>
      <ApplicationForm committees={committees} />
    </main>
  );
}
