# RichTextEditor

Een herbruikbare rich text editor gebaseerd op Tiptap, met een toolbar voor vet, cursief, koppen, lijsten, links en opmaak wissen. De editor produceert HTML die compatibel is met de bestaande `RichText`-renderer.

## Basisgebruik (controlled)

```tsx
"use client";

import { useState } from "react";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function Example() {
  const [content, setContent] = useState<string>("");

  return (
    <RichTextEditor
      value={content}
      onChange={setContent}
      placeholder="Enter phase description..."
      className="min-h-[200px]"
    />
  );
}
```

## Integratie met formulieren

```tsx
const [description, setDescription] = useState<string>("");

<RichTextEditor
  value={description}
  onChange={setDescription}
  placeholder="Beschrijf deze fase..."
/>
```

## Props

| Prop         | Type                    | Beschrijving                                      |
| ------------ | ----------------------- | ------------------------------------------------- |
| `value`      | `string`                | HTML-inhoud (controlled)                         |
| `onChange`   | `(html: string) => void`| Callback bij wijziging, ontvangt HTML             |
| `placeholder`| `string` (optioneel)    | Placeholder wanneer de editor leeg is             |
| `className`  | `string` (optioneel)    | Extra CSS-klassen voor de wrapper                 |
| `disabled`   | `boolean` (optioneel)   | Schakelt de editor en toolbar uit                 |

## Toolbar-knoppen

- **Vet** (Ctrl+B)
- **Cursief** (Ctrl+I)
- **Kop 1, 2, 3**
- **Opsomming** (bullet list)
- **Genummerde lijst**
- **Link** (opent dialoog voor URL)
- **Opmaak wissen**

## Styling aanpassen

Geef `className` door om de hoogte of breedte aan te passen:

```tsx
<RichTextEditor
  value={content}
  onChange={setContent}
  className="min-h-[200px] w-full"
/>
```

## HTML-output

De editor genereert semantische HTML die overeenkomt met de `RichText`-component:

- `<p>`, `<strong>`, `<em>`
- `<h1>`, `<h2>`, `<h3>`
- `<ul>`, `<ol>`, `<li>`
- `<a href="...">` met class `text-primary underline`

Deze HTML wordt veilig weergegeven door `RichText` met DOMPurify.
