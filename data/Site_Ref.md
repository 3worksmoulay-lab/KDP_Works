kdp-author-site/
├── index.html              # Clean layout with data-* placeholders
├── styles.css              # 3D book cover & spine styles
├── app.js                  # Fetches strings.json & renders the catalog
├── data/
│   ├── strings.json        # All UI text, icons, images & links
│   └── books.js            # Book inventory array
│   └── Site_Ref.md         # The website file structure (This file)
└── assets/
    └── images/             # Local covers & author portrait

################### Recommended Folder Structure ################

kdp-author-site/
├── index.html              # Author homepage (catalog grid & featured release)
├── book-detail.html        # Individual book page (reads ?id= from URL)
├── styles.css              # Custom 3D cover shadows & shared styling
├── app.js                  # Catalog filtering, search, and rendering logic
├── data/
│   └── books.js            # Shared book inventory array (used by both HTML pages)
└── assets/
    └── images/
        ├── author.jpg      # Author bio portrait
        └── covers/         # High-res KDP book cover images
            ├── silent-meridian.jpg
            └── deep-focus-blueprint.jpg
