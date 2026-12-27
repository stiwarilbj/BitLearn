// What the programs of this course need but don’t show: colors, memory on the GPU, and a way to look at it.
export const colors = `
const int BLUE = 0x3f7de8, SAND = 0xf3d9a4, CORAL = 0xff7f5c, SUN = 0xffcf4a;
const int LEAF = 0x2f9e5b, WHITE = 0xfffdf6, INK = 0x15171b, SKY = 0x9fd4ff;
`
// Memory on the GPU that starts empty, and pictures of what’s in it
export const hall = `
int* on_gpu(int n) {
  int* p;
  cudaMalloc(&p, n * sizeof(int));
  cudaMemset(p, 0, n * sizeof(int));
  return p;
}
float* floats_on_gpu(int n) {
  float* p;
  cudaMalloc(&p, n * sizeof(float));
  cudaMemset(p, 0, n * sizeof(float));
  return p;
}
int* picture_on_gpu(int wide, int high, const char* name) {
  int here[8192];
  int* p;
  load_picture(here, wide, high, name);
  cudaMalloc(&p, wide * high * sizeof(int));
  cudaMemcpy(p, here, wide * high * sizeof(int), cudaMemcpyHostToDevice);
  return p;
}
void look(int* wall, int wide, int high, const char* title) {
  int here[8192];
  cudaMemcpy(here, wall, wide * high * sizeof(int), cudaMemcpyDeviceToHost);
  show(here, wide, high, title);
}
`
export const tools = colors + hall
