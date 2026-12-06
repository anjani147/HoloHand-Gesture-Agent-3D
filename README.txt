HoloHand solid-surface prototype (jet engine only)
Original project: Tuba Khan, MIT license. Retain original LICENSE.
Extract these files into the existing repository root, then run python install.py and npm run dev.
The jet is procedural metal geometry, not a scanned or photorealistic asset. Other models retain point clouds. Existing sample-based picking is retained, so precision may differ from the mesh surface. To undo, restore src/scene.js.original to src/scene.js and delete src/solidJet.js. Do not commit the backup file.
