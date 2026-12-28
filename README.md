# Harshul Yadav · Portfolio

Personal website, project case studies and an interactive machine learning playground. Built with static HTML, CSS and vanilla JavaScript. All runtime assets are local. No build step or package installation is required.

## Run locally

From the folder containing `index.html`, run `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/).

## Publish with GitHub Pages

1. Extract the archive. Commit its contents to the repository so `index.html` and `assets/` sit at the root. Include the hidden configuration files when using Git.
2. Push to `main`. Under **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save.
3. Open the URL shown by GitHub Pages. Check the résumé download and open a case study from Projects.

Navigation and assets use relative URLs. Social preview metadata targets `https://harshulydv.github.io/`. If publishing elsewhere, update absolute preview URLs in the HTML to include the actual domain and repository path.

## Maintenance

| Location | Purpose |
| --- | --- |
| `index.html`, `about.html`, `projects.html`, `playground.html` | Main pages |
| Remaining root HTML files | Six individual project case studies |
| `assets/css/` | Shared foundations, navigation, transitions, components and page styles |
| `assets/js/` | Appearance, navigation, keyboard commands and page interactions |
| `assets/models/digits.js` | Trained model parameters and digit examples for the playground |
| `assets/documents/harshul-yadav-resume.pdf` | Replace in place to update the résumé |
| `assets/images/`, `assets/fonts/` | Social preview, icons and self-hosted fonts |

When adding a case study, copy a related HTML page, update its metadata and content, then link it from Projects. Review the homepage selection and keyboard commands in `assets/js/commands.js`. Keep shared header and footer markup consistent across the standalone pages.

Run `python3 tests/check_site.py` before committing. The check validates static local references and fragment targets. It also checks JavaScript syntax when Node.js is installed. Test theme switching, keyboard navigation with Ctrl/Cmd + K and the playground in a browser after changing scripts.

## Credits

Anybody and Familjen Grotesk are distributed under the [SIL Open Font License](assets/fonts/OFL.txt).

The digit demo uses the scikit-learn digits subset of [Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) by E. Alpaydin and C. Kaynak, UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Training included shifted and rotated examples. The interactive demos illustrate model behavior and sample scenarios.
