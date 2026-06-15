"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Stethoscope,
  Plus,
  Trash2,
  Printer,
  User,
  Building2,
  CalendarDays,
  Phone,
  MapPin,
  Pill,
  Hash,
  Download,
  Loader2,
} from "lucide-react";

type Prescription = {
  id: string;
  medicament: string;
  posologie: string;
  quantite: number;
  prix: number;
};

type Cabinet = {
  nom: string;
  medecin: string;
  specialite: string;
  adresse: string;
  telephone: string;
};

type Patient = {
  nom: string;
  age: string;
  date: string;
};

const uid = () => Math.random().toString(36).slice(2, 9);

function formatCFA(montant: number): string {
  return new Intl.NumberFormat("fr-FR").format(montant) + " FCFA";
}

export default function Home() {
  const [cabinet, setCabinet] = useState<Cabinet>({
    nom: "Cabinet Médical Le Bon Soin",
    medecin: "Dr. Amadou Diallo",
    specialite: "Médecine Générale",
    adresse: "Avenue de la Paix, Dakar",
    telephone: "+221 77 123 45 67",
  });

  const [patient, setPatient] = useState<Patient>({
    nom: "",
    age: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [lignes, setLignes] = useState<Prescription[]>([
    { id: uid(), medicament: "", posologie: "", quantite: 1, prix: 0 },
  ]);

  const [numero] = useState(
    () =>
      "ORD-" +
      new Date().getFullYear() +
      "-" +
      Math.floor(1000 + Math.random() * 9000)
  );

  const printRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [telechargement, setTelechargement] = useState(false);
  const [scale, setScale] = useState(1);

  // Largeur d'un A4 en pixels (210mm @ 96dpi)
  const A4_WIDTH_PX = 793.7;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const update = () => {
      const w = wrapper.clientWidth;
      setScale(Math.min(1, w / A4_WIDTH_PX));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  const total = useMemo(
    () => lignes.reduce((acc, l) => acc + l.quantite * l.prix, 0),
    [lignes]
  );

  const telechargerPDF = async () => {
    const element = printRef.current;
    if (!element) return;
    setTelechargement(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Conserve les proportions (pas de déformation), sur une seule page
      let imgWidth = pageWidth;
      let imgHeight = (canvas.height * pageWidth) / canvas.width;
      if (imgHeight > pageHeight) {
        imgHeight = pageHeight;
        imgWidth = (canvas.width * pageHeight) / canvas.height;
      }
      const offsetX = (pageWidth - imgWidth) / 2;

      pdf.addImage(imgData, "PNG", offsetX, 0, imgWidth, imgHeight);

      const nomFichier = `${numero}${
        patient.nom ? "-" + patient.nom.replace(/\s+/g, "_") : ""
      }.pdf`;
      pdf.save(nomFichier);
    } finally {
      setTelechargement(false);
    }
  };

  const ajouterLigne = () =>
    setLignes((prev) => [
      ...prev,
      { id: uid(), medicament: "", posologie: "", quantite: 1, prix: 0 },
    ]);

  const supprimerLigne = (id: string) =>
    setLignes((prev) => prev.filter((l) => l.id !== id));

  const majLigne = (
    id: string,
    champ: keyof Prescription,
    valeur: string | number
  ) =>
    setLignes((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [champ]: valeur } : l))
    );

  const dateLisible = patient.date
    ? new Date(patient.date).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <main className="min-h-screen">
      {/* Barre supérieure */}
      <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 text-brand-700">
            <Stethoscope className="h-6 w-6" />
            <span className="text-lg font-semibold">Générateur d'ordonnances</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-brand-600 px-4 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
            >
              <Printer className="h-4 w-4" />
              Imprimer
            </button>
            <button
              onClick={telechargerPDF}
              disabled={telechargement}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {telechargement ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {telechargement ? "Génération..." : "Télécharger le PDF"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-2">
        {/* ----- Colonne formulaire ----- */}
        <section className="no-print space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              <Building2 className="h-4 w-4" /> Cabinet
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nom du cabinet" value={cabinet.nom} onChange={(v) => setCabinet({ ...cabinet, nom: v })} />
              <Field label="Médecin" value={cabinet.medecin} onChange={(v) => setCabinet({ ...cabinet, medecin: v })} />
              <Field label="Spécialité" value={cabinet.specialite} onChange={(v) => setCabinet({ ...cabinet, specialite: v })} />
              <Field label="Téléphone" value={cabinet.telephone} onChange={(v) => setCabinet({ ...cabinet, telephone: v })} />
              <div className="sm:col-span-2">
                <Field label="Adresse" value={cabinet.adresse} onChange={(v) => setCabinet({ ...cabinet, adresse: v })} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
              <User className="h-4 w-4" /> Patient
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nom du patient" value={patient.nom} placeholder="Ex : Awa Ndiaye" onChange={(v) => setPatient({ ...patient, nom: v })} />
              <Field label="Âge" value={patient.age} placeholder="Ex : 34 ans" onChange={(v) => setPatient({ ...patient, age: v })} />
              <div className="sm:col-span-2">
                <Field label="Date" type="date" value={patient.date} onChange={(v) => setPatient({ ...patient, date: v })} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Prescriptions
              </h2>
              <button
                onClick={ajouterLigne}
                className="inline-flex items-center gap-1 rounded-lg border border-brand-600 px-3 py-1.5 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
              >
                <Plus className="h-4 w-4" /> Ligne
              </button>
            </div>

            <div className="space-y-3">
              {lignes.map((l, i) => (
                <div key={l.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">#{i + 1}</span>
                    <button
                      onClick={() => supprimerLigne(l.id)}
                      className="text-slate-400 transition hover:text-red-500"
                      aria-label="Supprimer la ligne"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Field label="Médicament" value={l.medicament} placeholder="Ex : Paracétamol 500mg" onChange={(v) => majLigne(l.id, "medicament", v)} />
                    <Field label="Posologie" value={l.posologie} placeholder="Ex : 1 cp x3 / jour" onChange={(v) => majLigne(l.id, "posologie", v)} />
                    <Field
                      label="Quantité"
                      type="number"
                      value={String(l.quantite)}
                      onChange={(v) => majLigne(l.id, "quantite", Number(v) || 0)}
                    />
                    <Field
                      label="Prix unitaire (FCFA)"
                      type="number"
                      value={String(l.prix)}
                      onChange={(v) => majLigne(l.id, "prix", Number(v) || 0)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ----- Colonne aperçu imprimable ----- */}
        <section>
          <div ref={wrapperRef} className="mx-auto w-full max-w-[210mm]">
            {/* Conserve le ratio A4 et réserve la bonne hauteur après mise à l'échelle */}
            <div
              className="a4-scaler relative w-full"
              style={{ height: `${297 * scale}mm` }}
            >
              <div
                ref={printRef}
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
                className="print-area absolute left-0 top-0 flex h-[297mm] w-[210mm] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md"
              >
            {/* Bandeau en-tête */}
            <div className="bg-brand-700 px-8 py-6 text-white">
              <div className="flex items-start justify-between gap-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Stethoscope className="h-7 w-7" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold leading-tight">
                      {cabinet.nom || "Cabinet Médical"}
                    </h1>
                    <p className="mt-0.5 text-sm font-medium text-brand-100">
                      {cabinet.medecin}
                    </p>
                    <p className="text-xs text-brand-100/80">{cabinet.specialite}</p>
                  </div>
                </div>
                <div className="space-y-1 text-right text-xs text-brand-100">
                  <p className="flex items-center justify-end gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {cabinet.adresse}
                  </p>
                  <p className="flex items-center justify-end gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {cabinet.telephone}
                  </p>
                </div>
              </div>
            </div>

            {/* Corps */}
            <div className="flex flex-1 flex-col px-8 py-6">
              {/* Bandeau infos patient / ordonnance */}
              <div className="grid grid-cols-3 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Patient
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {patient.nom || "—"}
                  </p>
                  {patient.age && (
                    <p className="text-xs text-slate-500">{patient.age}</p>
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    N° d'ordonnance
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 font-semibold text-slate-800">
                    <Hash className="h-3.5 w-3.5 text-slate-400" />
                    {numero}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Date
                  </p>
                  <p className="mt-0.5 flex items-center justify-end gap-1 font-semibold text-slate-800">
                    <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                    {dateLisible}
                  </p>
                </div>
              </div>

              {/* Titre */}
              <div className="my-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Pill className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold uppercase tracking-widest text-brand-800">
                  Ordonnance
                </h2>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Tableau des prescriptions */}
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-50 text-left text-xs uppercase tracking-wide text-brand-800">
                    <th className="rounded-l-md py-2.5 pl-3 pr-2 font-semibold">
                      Médicament &amp; posologie
                    </th>
                    <th className="px-2 py-2.5 text-center font-semibold">Qté</th>
                    <th className="px-2 py-2.5 text-right font-semibold">P.U.</th>
                    <th className="rounded-r-md py-2.5 pl-2 pr-3 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((l, i) => (
                    <tr
                      key={l.id}
                      className={`align-top ${i % 2 === 1 ? "bg-slate-50/60" : ""}`}
                    >
                      <td className="py-3 pl-3 pr-2">
                        <p className="font-medium text-slate-800">
                          {l.medicament || "—"}
                        </p>
                        {l.posologie && (
                          <p className="mt-0.5 text-xs text-slate-500">
                            {l.posologie}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-3 text-center text-slate-700">
                        {l.quantite}
                      </td>
                      <td className="px-2 py-3 text-right tabular-nums text-slate-700">
                        {formatCFA(l.prix)}
                      </td>
                      <td className="py-3 pl-2 pr-3 text-right font-medium tabular-nums text-slate-800">
                        {formatCFA(l.quantite * l.prix)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Total */}
              <div className="mt-5 flex justify-end">
                <div className="flex w-64 items-center justify-between rounded-lg bg-brand-700 px-5 py-3 text-white">
                  <span className="text-sm font-medium uppercase tracking-wide text-brand-100">
                    Total
                  </span>
                  <span className="text-xl font-bold tabular-nums">
                    {formatCFA(total)}
                  </span>
                </div>
              </div>

              {/* Signature */}
              <div className="mt-auto flex items-end justify-between pt-12">
                <p className="max-w-[55%] text-[11px] leading-relaxed text-slate-400">
                  Ordonnance générée électroniquement. Veuillez respecter
                  scrupuleusement la posologie indiquée par votre médecin.
                </p>
                <div className="text-center">
                  <div className="h-16 w-52 border-b border-slate-300" />
                  <p className="mt-1.5 text-sm text-slate-600">
                    Signature &amp; cachet
                  </p>
                </div>
              </div>
            </div>

            {/* Pied de page */}
            <div className="border-t border-slate-200 bg-slate-50 px-8 py-3 text-center text-[11px] text-slate-400">
              {cabinet.nom} — {cabinet.adresse} — {cabinet.telephone}
            </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
};

function Field({ label, value, onChange, placeholder, type = "text" }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
      />
    </label>
  );
}
