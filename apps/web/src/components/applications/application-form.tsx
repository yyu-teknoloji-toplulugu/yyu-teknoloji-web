"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import { submitApplication } from "@/lib/api/community";
import type {
  ApplicationResult,
  ApplicationType,
  CommitteeItem,
} from "@/types/community";

interface ApplicationFormProps {
  committees: CommitteeItem[];
}

type InvalidField =
  | "fullName"
  | "email"
  | "department"
  | "motivation"
  | "committeeId"
  | null;

export function ApplicationForm({ committees }: ApplicationFormProps) {
  const [type, setType] = useState<ApplicationType>("COMMITTEE");
  const [committeeId, setCommitteeId] = useState<string>(
    committees[0]?.id ?? "",
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [grade, setGrade] = useState("1. Sınıf");
  const [motivation, setMotivation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<InvalidField>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ApplicationResult | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInvalidField(null);

    if (fullName.trim().length < 2) {
      setInvalidField("fullName");
      setError("Ad soyad en az 2 karakter olmalıdır.");
      return;
    }
    if (!email.includes("@")) {
      setInvalidField("email");
      setError("Geçerli bir e-posta adresi giriniz.");
      return;
    }
    if (department.trim().length < 2) {
      setInvalidField("department");
      setError("Bölüm bilgisi en az 2 karakter olmalıdır.");
      return;
    }
    if (motivation.trim().length < 10) {
      setInvalidField("motivation");
      setError("Motivasyon metni en az 10 karakter olmalıdır.");
      return;
    }
    if (type === "COMMITTEE" && !committeeId) {
      setInvalidField("committeeId");
      setError("Komite başvuruları için komite seçimi zorunludur.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitApplication({
        type,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        studentNumber: studentNumber.trim() || undefined,
        department: department.trim(),
        grade: grade.trim(),
        motivation: motivation.trim(),
        committeeId: type === "COMMITTEE" ? committeeId : undefined,
      });
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Başvuru gönderilirken bir hata oluştu.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="form-panel" role="status" aria-live="polite">
        <div className="form-success">
          <span className="badge">
            <Icon name="check-circle" size={14} />
            <span>Başvuru Alındı · {result.status}</span>
          </span>
          <h2>Başvurun kaydedildi!</h2>
          <p>
            Başvuru numaran: <strong>{result.id}</strong>. Yönetim kurulu
            incelemesinin ardından e-posta adresin üzerinden bilgilendirme
            yapılacaktır.
          </p>
          <button
            className="action"
            type="button"
            onClick={() => {
              setResult(null);
              setMotivation("");
            }}
          >
            <span>Yeni başvuru oluştur</span>
            <Icon name="arrow-right" size={16} className="icon-arrow" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="form-panel form-stack"
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      noValidate
    >
      <p className="form-legend">
        Yıldız (*) ile işaretli alanların doldurulması zorunludur.
      </p>

      {error && (
        <div id="application-form-error" className="form-error" role="alert">
          <Icon name="alert-circle" size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="field">
        <label htmlFor="application-type">Başvuru Türü</label>
        <select
          id="application-type"
          value={type}
          onChange={(e) => setType(e.target.value as ApplicationType)}
        >
          <option value="COMMITTEE">Komite Başvurusu</option>
          <option value="MEMBERSHIP">Topluluk Üyeliği Başvurusu</option>
        </select>
      </div>

      {type === "COMMITTEE" && (
        <div className="field">
          <label htmlFor="committee-id">Komite Seçimi *</label>
          <select
            id="committee-id"
            value={committeeId}
            onChange={(e) => setCommitteeId(e.target.value)}
            aria-invalid={invalidField === "committeeId" || undefined}
            aria-describedby={
              invalidField === "committeeId"
                ? "application-form-error"
                : undefined
            }
          >
            {committees.map((committee) => (
              <option key={committee.id} value={committee.id}>
                {committee.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="field">
        <label htmlFor="full-name">Ad Soyad *</label>
        <input
          id="full-name"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Örn. Baran Öztunç"
          aria-invalid={invalidField === "fullName" || undefined}
          aria-describedby={
            invalidField === "fullName" ? "application-form-error" : undefined
          }
          required
        />
      </div>

      <div className="field">
        <label htmlFor="email">E-posta *</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@yyu.edu.tr"
          aria-invalid={invalidField === "email" || undefined}
          aria-describedby={
            invalidField === "email" ? "application-form-error" : undefined
          }
          required
        />
      </div>

      <div className="form-grid-2">
        <div className="field">
          <label htmlFor="phone">Telefon (İsteğe bağlı)</label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="05XX XXX XX XX"
          />
        </div>
        <div className="field">
          <label htmlFor="student-number">Öğrenci No (İsteğe bağlı)</label>
          <input
            id="student-number"
            type="text"
            inputMode="numeric"
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
            placeholder="240101010"
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field">
          <label htmlFor="department">Bölüm *</label>
          <input
            id="department"
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Bilgisayar Programcılığı"
            aria-invalid={invalidField === "department" || undefined}
            aria-describedby={
              invalidField === "department"
                ? "application-form-error"
                : undefined
            }
            required
          />
        </div>
        <div className="field">
          <label htmlFor="grade">Sınıf *</label>
          <select
            id="grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            <option value="Hazırlık">Hazırlık</option>
            <option value="1. Sınıf">1. Sınıf</option>
            <option value="2. Sınıf">2. Sınıf</option>
            <option value="3. Sınıf">3. Sınıf</option>
            <option value="4. Sınıf">4. Sınıf</option>
            <option value="Lisansüstü">Lisansüstü</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="motivation">Neden katılmak istiyorsun? *</label>
        <textarea
          id="motivation"
          rows={4}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="İlgi alanlarından ve toplulukta yapmak istediklerinden kısaca bahset..."
          aria-invalid={invalidField === "motivation" || undefined}
          aria-describedby={
            invalidField === "motivation"
              ? "application-form-error"
              : undefined
          }
          required
        />
      </div>

      <button className="action" type="submit" disabled={isSubmitting}>
        <span>{isSubmitting ? "Gönderiliyor..." : "Başvuruyu Gönder"}</span>
        {!isSubmitting && (
          <Icon name="arrow-up-right" size={16} className="icon-arrow" />
        )}
      </button>
    </form>
  );
}
