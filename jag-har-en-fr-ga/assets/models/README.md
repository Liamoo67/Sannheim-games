The bundled starter model lives here as:

assets/models/jersey.glb

Kit Creator loads that file with Three.js GLTFLoader and applies a generated CanvasTexture to UV-mapped meshes. Sponsor, badge, brand, player name, number, colors, and patterns are drawn into the same texture so they rotate with the model instead of floating as HTML.

You can replace it with a higher quality UV-mapped football jersey model using the same filename. For best results, unwrap the main shirt body so the chest/upper front uses the middle-upper area of the texture and the back print uses the middle-lower area. Any mesh with UV coordinates can receive the generated material.
