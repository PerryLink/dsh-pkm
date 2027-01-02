<div align="center">

# dsh-pkm

**DSH के लिए मल्टी-PKM वॉल्ट ब्रिज (Obsidian, SiYuan, Logseq, Notion): ऑप्टिमिस्टिक-लॉक डिफ़ पैचिंग, `.conflict.md` सुरक्षा और विकिलिंक सिंक**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-pkm-sync`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **डिफ़ॉल्ट रीड-ओनली + Unified Diff प्रीव्यू**: डिफ़ॉल्ट `readOnly: true` पर केवल 4 रीड/प्रीव्यू टूल्स उपलब्ध रहते हैं और `tools/pre-execute` पर राइट्स अवरुद्ध होते हैं।
- **ऑप्टिमिस्टिक लॉकिंग व `.conflict.md` सुरक्षा**: `requireOptimisticLock: true` प्रत्येक पैच पर `sha256` और `mtimeMs` की जाँच करता है; समवर्ती संपादन मिलने पर मूल नोट ओवरराइट करने के बजाय `.conflict.md` शाखा बनाता है।
- **क्रॉस-वॉल्ट खोज व बैकलिंग सिंक**: Obsidian, SiYuan, Logseq और Notion में frontmatter/`[[Wikilinks]]` खोज व स्वीकृति-नियंत्रित बैकलिंग सिंक।
- **वॉल्ट सीमा सुरक्षा व सीमित सारांश**: `realpath` पथ सुरक्षा और `maxSummaryBytes` (`8192` बाइट्स) सीमा लागू होती है।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-pkm
```

डिफ़ॉल्ट रीड-ओनली मोड में `pkm_list_vaults`, `pkm_search_notes`, `pkm_read_note` और `pkm_preview_patch` का तुरंत उपयोग करें।

## अंतर्निहित टूल्स

| टूल | डिफ़ॉल्ट स्थिति (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `pkm_list_vaults` | उपलब्ध | कॉन्फ़िगर किए गए Obsidian, SiYuan, Logseq व Notion वॉल्ट सूचीबद्ध करता है। |
| `pkm_search_notes` | उपलब्ध | नोट्स, frontmatter और `[[Wikilinks]]` में खोज करता है। |
| `pkm_read_note` | उपलब्ध | नोट को उसके वर्तमान `sha256` व `mtimeMs` लॉक टोकन के साथ पढ़ता है। |
| `pkm_preview_patch` | उपलब्ध | किसी भी लेखन से पहले Unified Diff प्रीव्यू बनाता है। |
| `pkm_apply_patch` | छिपा हुआ (राइट मोड + स्वीकृति) | Fail-Closed `ctx.approval` के बाद ऑप्टिमिस्टिक-लॉक पैच लागू करता है (टकराव पर `.conflict.md`)। |
| `pkm_sync_backlinks` | छिपा हुआ (राइट मोड + स्वीकृति) | Fail-Closed `ctx.approval` के बाद `[[Wikilink]]` बैकलिंग सिंक करता है। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-pkm` प्लगइन को सक्षम या अक्षम करता है। |
| `readOnly` | `boolean` | `true` | केवल 4 रीड/प्रीव्यू टूल्स दिखाता है और `tools/pre-execute` पर राइट्स रोकता है। |
| `requireOptimisticLock` | `boolean` | `true` | `sha256` + `mtimeMs` ऑप्टिमिस्टिक लॉकिंग अनिवार्य करता है और टकराव पर `.conflict.md` लिखता है। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए जाने वाले नोट अंश और खोज सारांश की अधिकतम बाइट सीमा। |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **क्रेडेंशियल अलगाव व Fail-Closed राइट्स**: रिमोट वॉल्ट क्रेडेंशियल `dsh-keyseam` से हल होते हैं और स्वीकृति न मिलने पर लेखन तुरंत रुक जाता है।
- **वॉल्ट सीमा गार्ड**: `realpath` जाँच वॉल्ट के बाहर सिमलिंक ट्रैवर्सल रोकती है।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जाँच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) व [LICENSE](LICENSE) देखें।
