# Small Groups Explorer

[Launch Small Groups Explorer](https://visual-algebra.github.io/small-groups/) · [Visual Algebra apps](https://visual-algebra.github.io/) · [YouTube videos](https://www.math.clemson.edu/~macaule/visualalgebra/youtube/index.html)

An interactive companion to *Visual Algebra* by [Matthew Macauley](https://www.math.clemson.edu/~macaule/). Choose a group in the menu or open an example directly.

| Example | Group | Order | Try this |
| --- | --- | --- | --- |
| [Triangle](https://visual-algebra.github.io/small-groups/#D3) | D₃ ≅ S₃ | 6 | Choose **Permutations** in Labels and open Triangle. The rotation (123) followed by the flip (23) gives (13). |
| [Square](https://visual-algebra.github.io/small-groups/#D4) | D₄ | 8 | Compare the two normal Klein four-subgroups. |
| [Pentagon](https://visual-algebra.github.io/small-groups/#D5) | D₅ | 10 | The five reflections form one conjugacy class. |
| [Hexagon](https://visual-algebra.github.io/small-groups/#D6) | D₆ | 12 | Select ⟨r³⟩ and choose **Quotient group** to recover D₃. |
| [Quaternions](https://visual-algebra.github.io/small-groups/#Q8) | Q₈ ≅ Dic₄ | 8 | Select ⟨−1⟩ in **Three views**. All three maximal cycles share the same center. |
| [Dicyclic group](https://visual-algebra.github.io/small-groups/#Dic6) | Dic₆ | 12 | Compare the quotients by ⟨r³⟩ and ⟨r²⟩ to see D₃ and C₄. |

## Open the explorer

Open [the standalone file](dist/Small%20Groups%20Explorer.html) in a current browser. That file contains the app, math fonts and styles. It can be copied on its own and opened offline. Links to LMFDB, the Visual Algebra apps, the YouTube videos and Matthew Macauley’s website use the internet.

For development, open **index.html** directly. To serve the source as a static site, keep the CSS, three client scripts and fonts folder next to it. No build step is required for the site.

## Vertex labels

For all six groups, choose **Matrices** in **Labels** to put the complex 2 × 2 matrices of Chapter 2 on the Cayley and cycle graphs. **Group properties** shows the generator matrices and a shortcut to the matrix labels. Hover over any matrix to identify the element. Subgroup and coset labels keep the selected word notation.

For Q₈ use ±1, ±i, ±j, ±k or generator words with r = i and s = j. For Dic₆ use words or quaternion labels with r = ζ₆ and s = j. Choose **Cycles of s** in the generator layout menu to arrange the elements in concentric 4-cycles. In both examples s² = −1. In the dihedral examples the optional rⁱsʲ notation uses s = f, so s² = 1.

For polygons, choose rotation-first or reflection-first words, the adjacent reflections s and t, or the action on the corners in cycle notation. Products of permutations are read from left to right. For the triangle all subgroup labels can use permutations. For the other polygons subgroup and quotient names retain their shorter r, f words. The large permutation tables scroll with fixed row and column headings.

## Things to try with the square

- Choose **Three views**. Select a lattice node to highlight its elements in both graphs. Select a vertex in either graph to generate a cyclic subgroup. The views stack on smaller screens.
- Remove the flip from the generator set. The two remaining cycles are the left cosets of the rotation subgroup. Choose two reflections to arrange the same elements in an octagon. Green always represents r⁻¹f, written r³f or fr.
- Choose **Two reflections** under Generators, then open **Square**. Chapter 2 uses s = f and t = fr. The four dashed axes are s, t, sts and tst. The quarter-turn is st = r. Use **Labels** to switch between words independently of the generator choices.
- Hover over a vertex to see its centralizer. Click a vertex or a reflection axis and select the subgroup in the **Centralizer** row to highlight all elements that commute with it.
- The **Conjugacy classes** panel opens by default. Use its color switch to color both graphs by element class. Select a purple singleton or an orange pair in the partition to see its elements. Use **Subgroup conjugacy classes** under the lattice for dashed outlines around each class of subgroups. The independent index and order scales are on by default.
- Switch element labels from rotation first to flip first, or follow the numbered square configurations. The positions of the group elements stay fixed.
- Select **Cycle graphs** in the subgroup label menu. Each miniature uses the symmetry colors from Chapter 3. In the subgroup diagram, a miniature represents one subgroup in its conjugacy class.
- Open the table and sort by left or right cosets. Selecting another subgroup changes the sort while keeping the chosen side. Each cell colors the coset containing its product. Compare the center with a reflection subgroup.
- Select a reflection subgroup and choose **Compare cosets**. The two shoeboxes keep the elements in the same positions. Blue cosets agree on the two sides and make up the normalizer. Selecting a box reveals its elements on the graphs.
- Select the center and choose **Quotient group** to see the Cayley graph of the Klein four-group. Hover over a highlighted lattice node to see its image. Use **Show original graph** to expand each coset back to its elements.
- For H = ⟨f⟩, choose **Quotient G-set**. Chapter 5’s action on right cosets sends Hx to Hxg. The two blue loops show that f fixes H and Hr². **Hide loops** leaves the fixed points in place. Change generators to see how they act on the same coset space. Choose **Why no quotient group?** to see two representatives of a left coset whose products land in different left cosets.
- In **Group properties**, expand **Images of the generators** to see all eight automorphisms. The four inner automorphisms form a Klein four-group. The other four form its second coset in Aut(D₄).
- Drag **Group properties** by its title bar, or focus the title and use the arrow keys. The eight internal semidirect product pairs appear in four classes under simultaneous conjugation in D₄. Expand a row to see the other pair. Select either pair to see its factors and how the complement acts by conjugation.

## Conventions and implementation

Products are read left to right. Arrows multiply on the right. For dihedral groups the rotation is counterclockwise by 360°/n and the flip reflects across the vertical axis. Internally element i + nj means r to the power i followed by f (or s in the dicyclic groups) to the power j. The right graph of a partial generating set connects left cosets of the subgroup generated by that set.

- **algebra.js** implements dihedral and dicyclic groups, matrix representations, closure, cosets, conjugation, normalizers, quotient multiplication, right coset actions and complements. The preferred generating lists and ordering of the subgroups follow Chapter 3.
- **diagrams.js** draws native SVG graphs and lattices, shoebox partitions and an HTML multiplication table. It keeps labels independent of the underlying elements.
- **app.js** coordinates selections, controls and transitions. Group selection updates the URL so a link can open directly on a particular group.
- **style.css** contains desktop and mobile layouts. The Main and Math Italic fonts are from KaTeX 0.16.22. See **fonts/LICENSE**.

## Rebuild and test

Run these commands in the project directory with Node.js.

```sh
node portable.cjs
node --test test/algebra.test.cjs
node test/browser.cjs
```

Only the last command needs the Playwright package and an installed copy of Google Chrome. The browser checks cover both the source and the portable build, including animations and viewport widths from 320 to 1440 pixels.
