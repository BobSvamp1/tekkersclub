# Graphics: assessment and prototype (28 Dec 2026)

The full assessment, in Swedish with pictures: https://claude.ai/artifact/RGaNy5njP5dar5uS8ijZ6i
The prototype: https://claude.ai/artifact/Cj4ceXB3CBojM6uma1xJmU

- `tools/gfxlab/` is a stand-alone WebGPU page. Nothing in `public/` uses it and it is never deployed.
- `capture.py` records one frame of the real WebGL match (meshes, textures, uniforms) and two seconds of bones, `pack.py` packs it, `build.py` puts the page together, `shot.py` takes pictures of it in headless Chrome. The scripts expect the paths of the workspace they were written in.
- Findings: most of the gain is light, shadows, grading and camera, not the API. WebGPU is the safe way to add them, as a second renderer that loads only when it is chosen. The WebGL 2 renderer stays for everyone else.
- Not measured: speed on real hardware. Pixel 10 (PowerVR) has known WebGPU driver faults.
