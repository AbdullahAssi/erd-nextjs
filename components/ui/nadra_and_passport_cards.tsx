// --- IdentityComparisonCards.tsx (can live in same file) ---
import Image from "next/image"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { showNotification } from "@/lib/utils/notifications"
import { nadraAPI } from "@/lib/api/nadra"
import { passportAPI, type PassportApiResponse } from "@/lib/api/passport"

type PersonDetails = {
  first_name?: string | null
  last_name?: string | null
  father_name?: string | null
  mother_name?: string | null
  gender?: string | null
  pakistan_city?: string | null
  date_of_birth?: string | null // YYYY-MM-DD
  birth_country?: string | null
  birth_city?: string | null
  profession?: string | null
  pakistan_address?: string | null
  photographBase64?: string | null // without data: prefix
}

const DEFAULT_AVATAR =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjE2MCIgdmlld0JveD0iMCAwIDEyOCAxNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iNjQiIGN5PSI0OCIgci09IjMyIiBmaWxsPSIjZWVlIi8+PHJlY3QgeD0iMTYiIHk9Ijk2IiB3aWR0aD0iOTYiIGhlaWdodD0iNDgiIGZpbGw9IiNlZWUiIHJ4PSIxMiIvPjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTYwIiBmaWxsPSIjZjdmOGZmIi8+PC9zdmc+"; // simple neutral placeholder

function val(v?: string | null) {
  const trimmed = (v ?? "").toString().trim()
  return trimmed.length ? trimmed : "Nil"
}

function ReadonlyRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground select-none">{label}</Label>
      <div
        aria-readonly
        className="h-9 flex items-center text-base font-semibold select-none"
        // optional: title for hover tooltip
        title={val(value)}
      >
        {val(value)}
      </div>
    </div>
  )
}


function mapPassportToDetails(p: PassportApiResponse): PersonDetails {
  const formatDate = (d: string) => {
    // input: DD-MMM-YYYY → YYYY-MM-DD
    try {
      const [dd, mon, yyyy] = d.split("-")
      const map: Record<string, string> = {
        JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06",
        JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12",
      }
      return `${yyyy}-${map[mon] ?? "01"}-${dd.padStart(2, "0")}`
    } catch {
      return d
    }
  }

  return {
    first_name: p.first_names,
    last_name: p.last_name,
    father_name: `${p.father_first_names ?? ""} ${p.father_last_name ?? ""}`.trim(),
    // mother_name not in passport API
    gender: p.gender === "m" ? "Male" : p.gender === "f" ? "Female" : p.gender,
    date_of_birth: p.birthdate ? formatDate(p.birthdate) : undefined,
    profession: p.profession,
    birth_country: p.birthcountry === "PK" ? "Pakistan" : p.birthcountry,
    birth_city: p.birthcity,
    pakistan_city: p.birthcountry === "PK" ? p.birthcity : "",
    photographBase64: p.photograph ?? null,
  }
}

interface IdentityComparisonCardsProps {
  citizenId: string
  fetchedPassportData?: PassportApiResponse | null
  fetchedNadraData?: any | null
}

export function IdentityComparisonCards({ 
  citizenId, 
  fetchedPassportData, 
  fetchedNadraData 
}: IdentityComparisonCardsProps) {
  const [loading, setLoading] = useState(false)
  const [nadra, setNadra] = useState<PersonDetails | null>(null)
  const [passport, setPassport] = useState<PersonDetails | null>(null)



  // Update cards when fetched data is provided as props
  useEffect(() => {
    if (fetchedPassportData) {
      const mappedPassportData = mapPassportToDetails(fetchedPassportData)
      setPassport(mappedPassportData)
    } else {
      setPassport(null)
    }
    
    if (fetchedNadraData) {
      // Check if this is actually passport data (since NADRA API is not implemented yet)
      if (fetchedNadraData.citizen_no || fetchedNadraData.first_names) {
        // This is passport data, map it for NADRA display
        const nadraMappedData = mapPassportToDetails(fetchedNadraData)
        const finalNadraData = {
          ...nadraMappedData,
          // For NADRA display, we might want to show some fields differently
          // or add placeholder for mother_name since passport doesn't have it
          mother_name: "Not available in passport data"
        }
        setNadra(finalNadraData)
      } else {
        // This is actual NADRA data (when implemented in future)
        setNadra({
          first_name: fetchedNadraData.first_name,
          last_name: fetchedNadraData.last_name,
          father_name: fetchedNadraData.father_name,
          mother_name: fetchedNadraData.mother_name,
          gender: fetchedNadraData.gender,
          pakistan_city: fetchedNadraData.pakistan_city,
          date_of_birth: fetchedNadraData.date_of_birth,
          birth_country: fetchedNadraData.pakistan_city,
          birth_city: fetchedNadraData.pakistan_city,
          profession: fetchedNadraData.profession,
          pakistan_address: fetchedNadraData.pakistan_address,
          photographBase64: null,
        })
      }
    } else {
      setNadra(null)
    }
  }, [fetchedPassportData, fetchedNadraData])

  const fetchBoth = async () => {
    if (!/^\d{13}$/.test(citizenId)) {
      showNotification.error("Enter a valid 13-digit citizen ID first")
      return
    }
    setLoading(true)
    try {
      // Try passport first
      try {
        const p = await passportAPI.getCitizenData(citizenId)
        setPassport(mapPassportToDetails(p))
      } catch (e) {
        setPassport(null)
        console.warn("Passport API failed:", e)
      }

      // Then NADRA
      try {
        const n = await nadraAPI.getCitizenData(citizenId)
        // Expecting NADRA fields already in our naming; adjust if needed
        setNadra({
          first_name: n.first_name,
          last_name: n.last_name,
          father_name: n.father_name,
          mother_name: n.mother_name,
          gender: n.gender,
          pakistan_city: n.pakistan_city,
          date_of_birth: n.date_of_birth, // assume YYYY-MM-DD
          birth_country: n.pakistan_city,
          birth_city: n.pakistan_city,
          profession: n.profession,
          pakistan_address: n.pakistan_address,
          photographBase64: null, // NADRA flow: no photo → keep null
        })
      } catch (e) {
        setNadra(null)
        console.warn("NADRA API failed:", e)
      }

      if (!nadra && !passport) {
        showNotification.error("Failed to fetch details from both sources")
      } else {
        showNotification.success("Details fetched")
      }
    } finally {
      setLoading(false)
    }
  }

  const imageSrc = (base64?: string | null) =>
    base64 && base64.trim().length > 0 ? `data:image/jpeg;base64,${base64}` : DEFAULT_AVATAR

  return (
    <div className="mt-6">
      
      {/* <div className="mb-2 flex justify-end">
        <Button type="button" onClick={fetchBoth} disabled={loading || !/^\d{13}$/.test(citizenId)}>
          {loading ? "Fetching..." : "Fetch Details"}
        </Button>
      </div> */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* NADRA */}
        <Card className="relative">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Nadra Details {fetchedNadraData && (fetchedNadraData.citizen_no || fetchedNadraData.first_names) && 
                <span className="text-sm text-muted-foreground">(Passport Data)</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8 space-y-4">
                <ReadonlyRow label="First name" value={nadra?.first_name} />
                <ReadonlyRow label="Last Name" value={nadra?.last_name} />
                <ReadonlyRow label="Fathers Name" value={nadra?.father_name} />
                <ReadonlyRow label="Mothers Name" value={nadra?.mother_name} />
                <ReadonlyRow label="Gender" value={nadra?.gender} />
                <ReadonlyRow label="Pakistan City" value={nadra?.pakistan_city} />
                <ReadonlyRow label="Date of Birth" value={nadra?.date_of_birth} />
                <ReadonlyRow label="Birth Country" value={nadra?.birth_country} />
                <ReadonlyRow label="Birth City" value={nadra?.birth_city} />
                <ReadonlyRow label="Profession" value={nadra?.profession} />
                <ReadonlyRow label="Pakistan Address" value={nadra?.pakistan_address} />
              </div>
              <div className="col-span-4 flex justify-end">
                <div className="h-[120px] w-[120px] overflow-hidden rounded-md border bg-white">
                  <Image
                    src={imageSrc(nadra?.photographBase64)}
                    alt="NADRA Photo"
                    width={120}
                    height={120}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PASSPORT */}
        <Card className="relative">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Passport Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8 space-y-4">
                <ReadonlyRow label="First name" value={passport?.first_name} />
                <ReadonlyRow label="Last Name" value={passport?.last_name} />
                <ReadonlyRow label="Fathers Name" value={passport?.father_name} />
                <ReadonlyRow label="Mothers Name" value={passport?.mother_name} />
                <ReadonlyRow label="Gender" value={passport?.gender} />
                <ReadonlyRow label="Pakistan City" value={passport?.pakistan_city} />
                <ReadonlyRow label="Date of Birth" value={passport?.date_of_birth} />
                <ReadonlyRow label="Birth Country" value={passport?.birth_country} />
                <ReadonlyRow label="Birth City" value={passport?.birth_city} />
                <ReadonlyRow label="Profession" value={passport?.profession} />
                <ReadonlyRow label="Pakistan Address" value={passport?.pakistan_address} />
              </div>
              <div className="col-span-4 flex justify-end">
                <div className="h-[120px] w-[120px] overflow-hidden rounded-md border bg-white">
                  <Image
                    src={imageSrc(passport?.photographBase64)}
                    alt="Passport Photo"
                    width={120}
                    height={120}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Note: If any API field is missing, "Nil" is shown. If photo is unavailable, a neutral placeholder is displayed. 
        NADRA card currently shows passport data since NADRA API is not yet implemented.
      </p>
    </div>
  )
}