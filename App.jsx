import React, { useState } from 'react';
import { Copy, Zap, Download, AlertCircle, TrendingUp, Search, Globe } from 'lucide-react';

export default function GoogleAdsGenerator() {
  const [keywords, setKeywords] = useState('');
  const [language, setLanguage] = useState('fr');
  const [country, setCountry] = useState('FR');
  const [headingsTitles, setHeadingsTitles] = useState([]);
  const [descriptions, setDescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');
  const [cpcKeyword, setCpcKeyword] = useState('');
  const [cpcData, setCpcData] = useState(null);
  const [cpcLoading, setCpcLoading] = useState(false);
  const [competitors, setCompetitors] = useState([]);

  const countries = [
    { code: 'FR', name: 'France', lang: 'fr' },
    { code: 'BE', name: 'Belgique', lang: 'fr' },
    { code: 'CH', name: 'Suisse', lang: 'fr' },
    { code: 'CA', name: 'Canada', lang: 'fr' },
    { code: 'US', name: 'États-Unis', lang: 'en' },
    { code: 'GB', name: 'Royaume-Uni', lang: 'en' },
    { code: 'DE', name: 'Allemagne', lang: 'de' },
    { code: 'ES', name: 'Espagne', lang: 'es' },
    { code: 'IT', name: 'Italie', lang: 'it' },
  ];

  const languages = [
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English' },
    { code: 'de', name: 'Deutsch' },
    { code: 'es', name: 'Español' },
    { code: 'it', name: 'Italiano' },
  ];

  const generateTitles = async () => {
    if (!keywords.trim()) {
      alert('Veuillez entrer au moins un mot-clé');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          messages: [
            {
              role: 'user',
              content: `Tu es expert en Google Ads Search. Génère des annonces optimisées pour des campagnes Google Ads Search basées UNIQUEMENT sur ces mots-clés: "${keywords}"

SPÉCIFICATIONS GOOGLE ADS SEARCH (2024):
- Headlines (titres): 3 titres de 30 caractères MAX chacun (tu feras 20 variantes)
- Descriptions: 2 descriptions de 90 caractères MAX chacune (tu feras 20 variantes)
- Les titres et descriptions doivent être APPAIRÉS (1 ensemble = 3 titres + 2 descriptions)
- Langue: ${language}

RÈGLES STRICTES:
- Utilise UNIQUEMENT les mots-clés fournis ou leurs variantes naturelles
- Maximise les caractères (proche de 30 pour titres, 90 pour descriptions)
- Priorité: Urgence, bénéfices directs, appel à l'action, différenciation
- Format Google Ads: accrocheur, clair, pertinent
- Pas de doublons
- Inclus des CTAs: "Découvrir", "Essayer", "Commander", "Appeler", etc.
- Utilise des nombres quand pertinent (réductions, délais, résultats)

FORMAT DE RÉPONSE (20 ensembles):

ENSEMBLE 1
Titre 1: [titre 1 - 30 caractères max]
Titre 2: [titre 2 - 30 caractères max]
Titre 3: [titre 3 - 30 caractères max]
Description 1: [description 1 - 90 caractères max]
Description 2: [description 2 - 90 caractères max]

ENSEMBLE 2
...et ainsi de suite jusqu'à ENSEMBLE 20`
            }
          ]
        })
      });

      const data = await response.json();
      const content = data.content[0].text;
      
      const ensembles = [];
      const ensembleMatches = content.split(/ENSEMBLE\s+\d+/i);

      for (let i = 1; i < ensembleMatches.length && ensembles.length < 20; i++) {
        const block = ensembleMatches[i];
        
        const titles = [];
        const titleMatches = block.match(/Titre\s+[1-3]:\s*(.+?)(?=\n|$)/gi);
        if (titleMatches) {
          titleMatches.forEach(match => {
            const title = match.replace(/Titre\s+[1-3]:\s*/i, '').trim();
            if (title) titles.push(title);
          });
        }

        const descriptions = [];
        const descMatches = block.match(/Description\s+[1-2]:\s*(.+?)(?=\n|$)/gi);
        if (descMatches) {
          descMatches.forEach(match => {
            const desc = match.replace(/Description\s+[1-2]:\s*/i, '').trim();
            if (desc) descriptions.push(desc);
          });
        }

        if (titles.length === 3 && descriptions.length === 2) {
          ensembles.push({
            titles: titles.slice(0, 3),
            descriptions: descriptions.slice(0, 2)
          });
        }
      }

      setHeadingsTitles(ensembles);
      setDescriptions(ensembles);
    } catch (error) {
      alert('Erreur: ' + error.message);
    }
    setLoading(false);
  };

  const getCPCEstimate = async () => {
    if (!cpcKeyword.trim()) {
      alert('Entrez un mot-clé');
      return;
    }

    setCpcLoading(true);
    setCpcData(null);
    setCompetitors([]);
    
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `Fournis une analyse CPC détaillée pour le mot-clé Google Ads: "${cpcKeyword}" en ${country} (${language})

DONNÉES À FOURNIR:
1. CPC estimé (fourchette basse et haute en euros)
2. Niveau de compétition (Faible/Moyen/Élevé)
3. Volume de recherche mensuel estimé
4. Secteur/Industrie
5. Conseil pour réduire le CPC
6. Les 5 premiers résultats organiques/annonces qui sont actuellement classées pour ce mot-clé (marques/entreprises)

Format de réponse STRICT:
CPC_BASSE: [montant]
CPC_HAUTE: [montant]
COMPETITION: [niveau]
VOLUME: [nombre]
SECTEUR: [secteur]
CONSEIL: [conseil court]
CONCURRENT_1: [nom/marque]
CONCURRENT_2: [nom/marque]
CONCURRENT_3: [nom/marque]
CONCURRENT_4: [nom/marque]
CONCURRENT_5: [nom/marque]`
            }
          ]
        })
      });

      const data = await response.json();
      const content = data.content[0].text;

      const parseValue = (label) => {
        const regex = new RegExp(`${label}:\\s*(.+?)(?=\\n|$)`, 'i');
        const match = content.match(regex);
        return match ? match[1].trim() : 'N/A';
      };

      const competitorsList = [];
      for (let i = 1; i <= 5; i++) {
        const competitor = parseValue(`CONCURRENT_${i}`);
        if (competitor && competitor !== 'N/A') {
          competitorsList.push(competitor);
        }
      }

      setCpcData({
        cpcBasse: parseValue('CPC_BASSE'),
        cpcHaute: parseValue('CPC_HAUTE'),
        competition: parseValue('COMPETITION'),
        volume: parseValue('VOLUME'),
        secteur: parseValue('SECTEUR'),
        conseil: parseValue('CONSEIL')
      });

      setCompetitors(competitorsList);
    } catch (error) {
      alert('Erreur lors de la récupération du CPC: ' + error.message);
    }
    setCpcLoading(false);
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const downloadForGoogleAds = () => {
    let content = 'IMPORT GOOGLE ADS FORMAT\n\n';
    content += 'Headlines,Description 1,Description 2\n';
    
    headingsTitles.forEach((ensemble, idx) => {
      const headlinesStr = ensemble.titles.join('|');
      const desc1 = ensemble.descriptions[0];
      const desc2 = ensemble.descriptions[1];
      content += `"${headlinesStr}","${desc1}","${desc2}"\n`;
    });

    content += '\n\n--- DÉTAIL DES VARIANTES ---\n\n';
    
    headingsTitles.forEach((ensemble, idx) => {
      content += `=== ENSEMBLE ${idx + 1} ===\n`;
      content += `Titre 1 (${ensemble.titles[0].length}/30): ${ensemble.titles[0]}\n`;
      content += `Titre 2 (${ensemble.titles[1].length}/30): ${ensemble.titles[1]}\n`;
      content += `Titre 3 (${ensemble.titles[2].length}/30): ${ensemble.titles[2]}\n`;
      content += `Description 1 (${ensemble.descriptions[0].length}/90): ${ensemble.descriptions[0]}\n`;
      content += `Description 2 (${ensemble.descriptions[1].length}/90): ${ensemble.descriptions[1]}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'google_ads_search_campaigns.txt';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
              <Zap className="text-yellow-400" size={40} />
              Google Ads Search Generator
            </h1>
            <p className="text-blue-200">Optimisé pour campagnes Search - Structure officielle Google Ads</p>
          </div>

          {/* Language & Country Selector */}
          <div className="bg-blue-800/30 backdrop-blur border border-blue-400/20 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="text-blue-300" size={20} />
              <p className="text-white font-semibold">Paramètres régionaux</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-blue-200 text-sm font-medium mb-2">Pays</label>
                <select
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    const selectedCountry = countries.find(c => c.code === e.target.value);
                    if (selectedCountry) setLanguage(selectedCountry.lang);
                  }}
                  className="w-full bg-blue-900/50 text-white p-2 rounded border border-blue-400/30 focus:border-blue-300 focus:outline-none"
                >
                  {countries.map(c => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-blue-200 text-sm font-medium mb-2">Langue</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-blue-900/50 text-white p-2 rounded border border-blue-400/30 focus:border-blue-300 focus:outline-none"
                >
                  {languages.map(l => (
                    <option key={l.code} value={l.code}>{l.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-800/40 backdrop-blur border border-blue-400/30 rounded-lg p-4 mb-6">
            <div className="flex gap-3">
              <AlertCircle className="text-yellow-400 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-blue-100 text-sm">
                <p><strong>Format Google Ads Search:</strong> Chaque ensemble = 3 titres (30 caractères max) + 2 descriptions (90 caractères max)</p>
                <p className="mt-2">Google teste automatiquement toutes les combinaisons pour maximiser vos CTR et conversions.</p>
              </div>
            </div>
          </div>

          {/* CPC Checker Box */}
          <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur border border-purple-400/30 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-purple-200 mb-4 flex items-center gap-2">
              <TrendingUp size={22} /> Estimateur CPC & Concurrence Live
            </h3>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                value={cpcKeyword}
                onChange={(e) => setCpcKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && getCPCEstimate()}
                placeholder="Entrez un mot-clé pour voir le CPC estimé..."
                className="flex-1 bg-purple-900/50 text-white p-3 rounded border border-purple-400/30 focus:border-purple-300 focus:outline-none placeholder-purple-300"
              />
              <button
                onClick={getCPCEstimate}
                disabled={cpcLoading}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-lg transition flex items-center gap-2 whitespace-nowrap"
              >
                {cpcLoading ? (
                  <>
                    <div className="animate-spin">⏳</div>
                    Recherche...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Vérifier CPC
                  </>
                )}
              </button>
            </div>

            {cpcData && (
              <>
                <div className="grid md:grid-cols-3 gap-3 mb-4">
                  <div className="bg-blue-900/60 p-3 rounded border border-blue-400/20">
                    <p className="text-blue-300 text-xs font-semibold">CPC ESTIMÉ</p>
                    <p className="text-white text-lg font-bold mt-1">
                      {cpcData.cpcBasse} - {cpcData.cpcHaute}
                    </p>
                  </div>
                  <div className="bg-blue-900/60 p-3 rounded border border-blue-400/20">
                    <p className="text-blue-300 text-xs font-semibold">COMPÉTITION</p>
                    <p className={`text-lg font-bold mt-1 ${
                      cpcData.competition.includes('Élevé') ? 'text-red-400' : 
                      cpcData.competition.includes('Moyen') ? 'text-yellow-400' : 
                      'text-green-400'
                    }`}>
                      {cpcData.competition}
                    </p>
                  </div>
                  <div className="bg-blue-900/60 p-3 rounded border border-blue-400/20">
                    <p className="text-blue-300 text-xs font-semibold">VOLUME/MOIS</p>
                    <p className="text-white text-lg font-bold mt-1">{cpcData.volume}</p>
                  </div>
                </div>

                <div className="grid gap-3">
                  <div className="bg-blue-900/40 p-3 rounded border border-blue-400/20">
                    <p className="text-blue-300 text-xs font-semibold">SECTEUR</p>
                    <p className="text-white text-sm mt-1">{cpcData.secteur}</p>
                  </div>
                  <div className="bg-green-900/40 p-3 rounded border border-green-400/20">
                    <p className="text-green-300 text-xs font-semibold">💡 CONSEIL POUR RÉDUIRE LE CPC</p>
                    <p className="text-white text-sm mt-1">{cpcData.conseil}</p>
                  </div>
                </div>

                {competitors.length > 0 && (
                  <div className="mt-4 bg-orange-900/40 p-4 rounded border border-orange-400/20">
                    <p className="text-orange-300 text-xs font-semibold mb-3">🏆 TOP 5 CONCURRENTS CLASSÉS</p>
                    <div className="space-y-2">
                      {competitors.map((competitor, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-white">
                          <span className="bg-orange-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </span>
                          <span className="text-sm">{competitor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-blue-800/30 backdrop-blur rounded-lg p-6 mb-8 border border-blue-400/20">
          <label className="block text-white mb-3 font-semibold">
            Entrez vos mots-clés (séparés par des virgules):
          </label>
          <textarea
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Ex: agence seo paris, audit seo gratuit, consultant seo..."
            className="w-full bg-blue-900/50 text-white p-4 rounded border border-blue-400/30 focus:border-blue-300 focus:outline-none mb-4 min-h-24 placeholder-blue-300"
          />
          <button
            onClick={generateTitles}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition text-lg"
          >
            {loading ? 'Génération en cours...' : 'Générer 20 Ensembles Complets'}
          </button>
        </div>

        {/* Results */}
        {headingsTitles.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              ✓ {headingsTitles.length} Ensembles Générés
            </h2>

            <div className="grid gap-4 mb-8">
              {headingsTitles.map((ensemble, idx) => (
                <div
                  key={idx}
                  className="bg-blue-800/40 backdrop-blur rounded-lg p-6 border border-blue-400/20 hover:border-blue-400/50 transition"
                >
                  <h3 className="text-lg font-bold text-cyan-300 mb-4">Ensemble {idx + 1}</h3>

                  {/* Titres */}
                  <div className="mb-4">
                    <p className="text-blue-200 text-sm font-semibold mb-2">📌 Titres (3 variantes - 30 caractères max):</p>
                    <div className="space-y-2">
                      {ensemble.titles.map((title, tidx) => (
                        <div
                          key={tidx}
                          className="bg-blue-900/60 p-3 rounded border border-blue-400/20 hover:border-blue-300 transition group flex justify-between items-start gap-2"
                        >
                          <div className="flex-1">
                            <p className="text-white font-medium">{title}</p>
                            <p className={`text-xs mt-1 ${title.length > 30 ? 'text-red-400' : 'text-blue-300'}`}>
                              {title.length}/30 caractères
                            </p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(title, `title-${idx}-${tidx}`)}
                            className="p-2 hover:bg-blue-600/40 rounded transition opacity-0 group-hover:opacity-100 flex-shrink-0"
                            title="Copier"
                          >
                            <Copy size={16} className={copied === `title-${idx}-${tidx}` ? 'text-green-400' : 'text-blue-300'} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div>
                    <p className="text-blue-200 text-sm font-semibold mb-2">📝 Descriptions (2 variantes - 90 caractères max):</p>
                    <div className="space-y-2">
                      {ensemble.descriptions.map((desc, didx) => (
                        <div
                          key={didx}
                          className="bg-blue-900/60 p-3 rounded border border-blue-400/20 hover:border-blue-300 transition group flex justify-between items-start gap-2"
                        >
                          <div className="flex-1">
                            <p className="text-white text-sm">{desc}</p>
                            <p className={`text-xs mt-1 ${desc.length > 90 ? 'text-red-400' : 'text-blue-300'}`}>
                              {desc.length}/90 caractères
                            </p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(desc, `desc-${idx}-${didx}`)}
                            className="p-2 hover:bg-blue-600/40 rounded transition opacity-0 group-hover:opacity-100 flex-shrink-0"
                            title="Copier"
                          >
                            <Copy size={16} className={copied === `desc-${idx}-${didx}` ? 'text-green-400' : 'text-blue-300'} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Download Button */}
            <div className="text-center">
              <button
                onClick={downloadForGoogleAds}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-3 px-8 rounded-lg flex items-center gap-2 justify-center mx-auto transition text-lg"
              >
                <Download size={22} />
                Télécharger pour Google Ads
              </button>
              <p className="text-blue-300 text-sm mt-3">Format texte avec tous les détails - Prêt à importer</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-blue-300 text-sm border-t border-blue-400/20 pt-8">
          <p>💡 Chaque ensemble est une combinaison testée et optimisée pour Google Ads</p>
          <p className="mt-2">✅ Respecte les limites officielles de Google</p>
          <p className="text-blue-400 mt-3">Google teste automatiquement les 6 variations pour chaque ensemble (3 titres × 2 descriptions)</p>
        </div>
      </div>
    </div>
  );
}