"use client";

import { useRef, useState } from "react";

export default function LetterEditor({ initialContent, title }: { initialContent: string; title: string }) {
    const [content, setContent] = useState(initialContent);
    const [replacements, setReplacements] = useState<Record<string, string>>({});
    const [status, setStatus] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const remaining = content.match(/\[[^\]\n]+\]/g) ?? [];
    const fields = Array.from(new Set(remaining));

    function applyFields() {
        let next = content;
        for (const field of fields) {
            const value = replacements[field]?.trim();
            if (value) next = next.split(field).join(value);
        }
        setContent(next);
        setReplacements({});
        setStatus("Les champs renseignés ont été appliqués. Relisez le texte avant l’envoi.");
    }

    async function copyLetter() {
        try {
            await navigator.clipboard.writeText(content);
            setStatus("Lettre copiée.");
        } catch {
            textareaRef.current?.focus();
            textareaRef.current?.select();
            setStatus("La copie automatique est indisponible. Le texte est sélectionné : utilisez la commande Copier de votre appareil.");
        }
    }

    function downloadLetter() {
        const blob = new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/(^-|-$)/g, "")}.txt`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("Votre fichier texte a été préparé pour le téléchargement.");
    }

    function printLetter() {
        const popup = window.open("", "_blank");
        if (!popup) {
            setStatus("La fenêtre d’impression a été bloquée. Autorisez les fenêtres pour ce site ou téléchargez le texte.");
            return;
        }
        popup.opener = null;
        popup.document.write(`<!doctype html><html lang="fr"><head><title>Lettre à imprimer</title><style>body{font:16px/1.65 Georgia,serif;max-width:760px;margin:48px auto;padding:0 32px;white-space:pre-wrap;color:#172033}</style></head><body></body></html>`);
        popup.document.title = title;
        popup.document.body.textContent = content;
        popup.document.close();
        popup.focus();
        popup.print();
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="font-heading font-bold text-gray-900">Personnalisez votre lettre</h2>
                    <p className="text-sm text-gray-600">Remplissez les champs avec l’aide ci-dessous ou modifiez directement le texte.</p>
                </div>
                <button type="button" onClick={() => { setContent(initialContent); setReplacements({}); setStatus("Le modèle initial a été restauré."); }} className="text-left text-sm font-semibold text-pro-700 hover:text-pro-900">Réinitialiser</button>
            </div>
            <div className="border-b border-gray-100 px-5 py-5">
                <p className="text-sm text-gray-600 mb-3">Vos modifications restent dans ce navigateur, sans envoi ni sauvegarde sur le site. Téléchargez votre lettre pour la conserver.</p>
                <p className={remaining.length ? "text-sm font-semibold text-amber-900" : "text-sm font-semibold text-green-800"} role="status" aria-live="polite" aria-atomic="true">
                    {remaining.length ? `${remaining.length} passage${remaining.length > 1 ? "s" : ""} entre crochets à compléter (${fields.length} champ${fields.length > 1 ? "s" : ""} différent${fields.length > 1 ? "s" : ""}).` : "Aucun champ entre crochets restant. Vérifiez encore les faits, les pièces jointes et le destinataire."}
                </p>
                {fields.length > 0 && <details className="mt-4">
                    <summary className="cursor-pointer text-pro-700 font-semibold">Remplir les champs avec l’aide guidée</summary>
                    <p className="text-sm text-gray-600 mt-3">Un champ identique est remplacé partout dans la lettre. Les champs laissés vides et vos autres modifications sont conservés.</p>
                    <div className="grid sm:grid-cols-2 gap-4 mt-4">
                        {fields.map((field, index) => <label key={field} htmlFor={`letter-field-${index}`} className="block text-sm text-gray-700">
                            {field.slice(1, -1)}
                            <input id={`letter-field-${index}`} type="text" value={replacements[field] ?? ""} onChange={event => setReplacements(current => ({ ...current, [field]: event.target.value }))} className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-pro-500" />
                        </label>)}
                    </div>
                    <button type="button" onClick={applyFields} disabled={!fields.some(field => replacements[field]?.trim())} className="btn-secondary text-sm mt-5 disabled:opacity-50">Appliquer les champs renseignés</button>
                </details>}
            </div>
            <textarea
                ref={textareaRef}
                aria-label="Texte de la lettre à personnaliser"
                value={content}
                onChange={(event) => { setContent(event.target.value); setStatus(""); }}
                spellCheck
                className="min-h-[680px] w-full resize-y px-5 py-6 font-mono text-sm leading-7 text-gray-700 outline-none focus:ring-2 focus:ring-inset focus:ring-pro-300 sm:px-8"
            />
            <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50 p-4 sm:flex-row sm:flex-wrap">
                <button type="button" onClick={copyLetter} className="btn-primary text-sm">Copier la lettre</button>
                <button type="button" onClick={downloadLetter} className="btn-secondary text-sm">Télécharger en texte</button>
                <button type="button" onClick={printLetter} className="btn-secondary text-sm">Imprimer / enregistrer en PDF</button>
            </div>
            <p role="status" aria-live="polite" className="px-5 py-3 text-sm text-pro-800">{status}</p>
        </div>
    );
}
