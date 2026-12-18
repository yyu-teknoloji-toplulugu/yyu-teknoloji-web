import { formatIstanbulDateRange } from "@/lib/api/admin-events";

interface TicketInformationProps {
  attendeeName?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  location?: string | null;
  registrationId: string;
}

export function TicketInformation({
  attendeeName,
  startsAt,
  endsAt,
  location,
  registrationId,
}: TicketInformationProps) {
  const dateRange = startsAt
    ? formatIstanbulDateRange(startsAt, endsAt ?? null)
    : null;
  const shortRef = registrationId.slice(0, 8).toUpperCase();

  return (
    <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
      {attendeeName ? (
        <div>
          <dt className="text-[#B2C2D6]/75">Katılımcı</dt>
          <dd className="mt-0.5 font-semibold text-[#F5F8FF]">{attendeeName}</dd>
        </div>
      ) : null}

      <div>
        <dt className="text-[#B2C2D6]/75">Kayıt Referansı</dt>
        <dd className="mt-0.5 font-mono font-semibold text-[#38BDF8]">
          #{shortRef}
        </dd>
      </div>

      {dateRange ? (
        <>
          <div>
            <dt className="text-[#B2C2D6]/75">Etkinlik Tarihi</dt>
            <dd className="mt-0.5 font-medium text-[#F5F8FF]">
              {dateRange.dateText}
            </dd>
          </div>
          <div>
            <dt className="text-[#B2C2D6]/75">Başlangıç Saati</dt>
            <dd className="mt-0.5 font-mono font-medium text-[#F5F8FF]">
              {dateRange.timeText}
            </dd>
          </div>
        </>
      ) : null}

      {location ? (
        <div className="sm:col-span-2">
          <dt className="text-[#B2C2D6]/75">Etkinlik Konumu</dt>
          <dd className="mt-0.5 font-medium text-[#F5F8FF]">{location}</dd>
        </div>
      ) : null}
    </dl>
  );
}
