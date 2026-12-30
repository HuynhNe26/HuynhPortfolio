export const CUSTOM_EFFECT_IDS = [
  'rain-glass',
  'sakura-breeze',
  'autumn-maple',
  'fireflies-glow',
  'ocean-bubbles',
  'aurora-veil',
  'starfield-3d',
  'shooting-stars',
  'sunbeam-dust',
  'bokeh-lights',
  'cursor-spotlight',
  'cursor-sparkle',
  'click-ripple',
  'click-confetti',
  'scroll-progress-glow',
  'constellation-net',
  'matrix-code',
  'floating-lanterns',
  'fireworks-ambient',
  'prism-waves',
] as const;

export type CustomEffectId = (typeof CUSTOM_EFFECT_IDS)[number];

export type CustomEffectCategory = 'nature' | 'light' | 'interactive' | 'tech';

export interface CustomEffectDefinition {
  id: CustomEffectId;
  category: CustomEffectCategory;
  icon: string;
  nameVi: string;
  descVi: string;
}

export const CUSTOM_EFFECT_CATEGORIES: { id: 'all' | CustomEffectCategory; labelVi: string }[] = [
  { id: 'all', labelVi: 'Tất cả (20)' },
  { id: 'nature', labelVi: 'Thiên nhiên & Thời tiết' },
  { id: 'light', labelVi: 'Ánh sáng & Bầu trời' },
  { id: 'interactive', labelVi: 'Chuột & Cuộn trang' },
  { id: 'tech', labelVi: 'Công nghệ & Lễ hội' },
];

export const CUSTOM_EFFECTS_CATALOG: CustomEffectDefinition[] = [
  // 1-5: Nature & Weather
  {
    id: 'rain-glass',
    category: 'nature',
    icon: '🌧️',
    nameVi: 'Mưa rơi chéo & gợn nước',
    descVi: 'Làn mưa rơi nghiêng theo chiều gió kèm vòng gợn nước li ti ở cạnh dưới màn hình.',
  },
  {
    id: 'sakura-breeze',
    category: 'nature',
    icon: '🌸',
    nameVi: 'Cánh hoa anh đào bay gió',
    descVi: 'Cánh hoa anh đào hồng phớt xoay 3D lượn nhẹ theo tốc độ cuộn trang.',
  },
  {
    id: 'autumn-maple',
    category: 'nature',
    icon: '🍁',
    nameVi: 'Lá phong thu xoay 3D',
    descVi: 'Lá phong màu hổ phách & đỏ gạch rơi xoay tự nhiên tạo không khí mùa thu.',
  },
  {
    id: 'fireflies-glow',
    category: 'nature',
    icon: '✨',
    nameVi: 'Đom đóm lập lòe ban đêm',
    descVi: 'Các đốm sáng đom đóm ấm áp bay lơ lửng và chớp sáng nhịp nhàng tự nhiên.',
  },
  {
    id: 'ocean-bubbles',
    category: 'nature',
    icon: '🫧',
    nameVi: 'Bong bóng xà phòng óng ánh',
    descVi: 'Bong bóng trong suốt phản chiếu ánh sáng nổi chậm từ đáy màn hình lên.',
  },

  // 6-10: Light, Sky & Space
  {
    id: 'aurora-veil',
    category: 'light',
    icon: '🌌',
    nameVi: 'Dải cực quang Bắc Cực',
    descVi: 'Dải sáng cực quang mềm mại uốn lượn nhẹ phía trên màn hình, tự thích nghi sáng/tối.',
  },
  {
    id: 'starfield-3d',
    category: 'light',
    icon: '⭐',
    nameVi: 'Bầu trời sao 3D parallax',
    descVi: 'Nhiều tầng sao lấp lánh trôi có chiều sâu 3D mỗi khi người xem cuộn trang.',
  },
  {
    id: 'shooting-stars',
    category: 'light',
    icon: '☄️',
    nameVi: 'Mưa sao băng lướt ngang',
    descVi: 'Vệt sao băng có đuôi sáng mảnh định kỳ lướt chéo qua góc trên màn hình.',
  },
  {
    id: 'sunbeam-dust',
    category: 'light',
    icon: '☀️',
    nameVi: 'Tia nắng & bụi vàng lơ lửng',
    descVi: 'Luồng nắng xiên dịu nhẹ từ góc trên kèm các hạt bụi nắng trôi chậm rãi.',
  },
  {
    id: 'bokeh-lights',
    category: 'light',
    icon: '🔮',
    nameVi: 'Ánh đèn Bokeh điện ảnh',
    descVi: 'Các vòng tròn ánh sáng xóa phông mờ ảo trôi nổi có chiều sâu điện ảnh.',
  },

  // 11-15: Interactive Cursor & Scroll
  {
    id: 'cursor-spotlight',
    category: 'interactive',
    icon: '🔦',
    nameVi: 'Vầng sáng theo con trỏ chuột',
    descVi: 'Quầng sáng mềm mại di chuyển mượt theo vị trí chuột tạo điểm nhấn tinh tế.',
  },
  {
    id: 'cursor-sparkle',
    category: 'interactive',
    icon: '💫',
    nameVi: 'Bụi sao lấp lánh theo chuột',
    descVi: 'Tia sáng kim cương li ti tỏa nhẹ theo quỹ đạo di chuyển chuột rồi tan dần.',
  },
  {
    id: 'click-ripple',
    category: 'interactive',
    icon: '💧',
    nameVi: 'Sóng nước lan tỏa khi bấm chuột',
    descVi: 'Vòng sóng nước đồng tâm gợn nhẹ tỏa ra tại mỗi điểm người dùng click/chạm.',
  },
  {
    id: 'click-confetti',
    category: 'interactive',
    icon: '🎉',
    nameVi: 'Pháo giấy nổ bung khi click',
    descVi: 'Mảnh giấy màu nhỏ bật tung theo trọng lực mỗi khi bấm chuột trên trang.',
  },
  {
    id: 'scroll-progress-glow',
    category: 'interactive',
    icon: '📏',
    nameVi: 'Thanh tiến độ cuộn phát sáng',
    descVi: 'Đường chỉ ánh sáng mảnh ở mép trên cùng hiển thị chính xác tiến độ đọc trang.',
  },

  // 16-20: Tech, Geometric & Celebration
  {
    id: 'constellation-net',
    category: 'tech',
    icon: '🕸️',
    nameVi: 'Mạng lưới chòm sao tương tác',
    descVi: 'Các điểm tọa độ nối dây mảnh tự động liên kết mượt mà với con trỏ chuột.',
  },
  {
    id: 'matrix-code',
    category: 'tech',
    icon: '💻',
    nameVi: 'Mưa ký tự lập trình ở viền trang',
    descVi: 'Dòng mã nhị phân/ký tự code mờ nhẹ chạy dọc 2 bên mép đậm chất Developer.',
  },
  {
    id: 'floating-lanterns',
    category: 'tech',
    icon: '🏮',
    nameVi: 'Đèn hoa đăng thả trời',
    descVi: 'Đèn lồng giấy phát sáng ấm áp bay chậm lên cao và đung đưa theo gió.',
  },
  {
    id: 'fireworks-ambient',
    category: 'tech',
    icon: '🎆',
    nameVi: 'Pháo hoa tầm cao tự động',
    descVi: 'Pháo hoa định kỳ bắn lên ở 2 bên màn hình và nở thành chùm tia sáng rơi nhẹ.',
  },
  {
    id: 'prism-waves',
    category: 'tech',
    icon: '🌊',
    nameVi: 'Sóng lụa 3D ở đáy màn hình',
    descVi: 'Nhiều lớp sóng bán trong suốt uốn lượn nhẹ dưới chân trang theo nhịp cuộn.',
  },
];

export function isValidCustomEffectId(value: string): value is CustomEffectId {
  return (CUSTOM_EFFECT_IDS as readonly string[]).includes(value);
}

export function sanitizeCustomEffects(values?: readonly string[] | null): CustomEffectId[] {
  if (!Array.isArray(values)) return [];
  const unique = new Set<CustomEffectId>();
  for (const v of values) {
    if (typeof v === 'string' && isValidCustomEffectId(v)) {
      unique.add(v);
    }
  }
  return Array.from(unique);
}
