export const SITE = {
  name: 'Instituto Musicel',
  tagline: 'Desenvolvendo o potencial de cada aluno através da arte',
  description:
    'Desde 1993 unindo ciência, música e arte para o desenvolvimento humano. Aulas presenciais em Paulínia e Hortolândia, cursos online, clínica multidisciplinar e loja de materiais pedagógicos.',
  url: 'https://www.musicel.com.br',
  email: 'institutomusicel@gmail.com',
  whatsappNumber: '5519981944278',
  whatsappDisplay: '(19) 98194-4278',
  secondaryPhone: '(19) 98420-9428',
  foundedYear: 1993,
  social: {
    instagram: 'https://instagram.com/institutomusicel',
    facebook: 'https://www.facebook.com/institutomusicel',
    youtube: 'https://www.youtube.com/@celia0701',
  },
  units: [
    {
      name: 'Unidade Paulínia',
      address: 'Av. Brasília, 665',
      city: 'Paulínia - SP',
      postalCode: '13140-344',
      phone: '(19) 98194-4278',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Av.+Bras%C3%ADlia,+665+-+Paul%C3%ADnia+-+SP',
    },
    {
      name: 'Unidade Hortolândia',
      address: 'Consulte endereço e horários',
      city: 'Hortolândia - SP',
      postalCode: '',
      phone: '(19) 98194-4278',
      mapsUrl: 'https://wa.me/5519981944278?text=Ol%C3%A1!%20Gostaria%20de%20informa%C3%A7%C3%B5es%20sobre%20a%20Unidade%20Hortol%C3%A2ndia.',
    },
  ],
  externalMemberPortal: 'https://www.musicel.com.br/curso-online',
};

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function formatBRL(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const NAV_LINKS = [
  { label: 'Início', href: '/' },
  { label: 'Sobre', href: '/sobre-nos' },
  { label: 'Música & Cursos', href: '/academia-musical' },
  { label: 'Clínica', href: '/especialistas' },
  { label: 'Equipe', href: '/equipe' },
  { label: 'Loja', href: '/loja' },
  { label: 'Contato', href: '/contato' },
];

export const HISTORY_TIMELINE = [
  {
    year: '1993',
    title: 'Escola “Dream Music”',
    city: 'Ilha Solteira · SP',
    text: 'Nasce a atuação com ensino e aprendizagem musical voltado tanto a alunos iniciantes quanto a estudantes com dificuldades de aprendizagem, fortalecendo competências essenciais para tocar um instrumento.',
    tone: 'mint',
  },
  {
    year: '2005',
    title: 'Nasce o Instituto Musicel',
    city: 'Ciência + Arte',
    text: 'A partir dos estudos sobre os benefícios da música para o cérebro e o desenvolvimento humano, o instituto é fundado com o propósito de compartilhar conhecimento e apoiar alunos e educadores.',
    tone: 'peach',
  },
  {
    year: 'Hoje',
    title: 'Escola, Clínica & Editora Pedagógica',
    city: 'Paulínia, Hortolândia e Online',
    text: 'Além dos cursos livres, oferece capacitação profissionalizante para educadores, atendimento clínico multidisciplinar e mais de 70 materiais didáticos próprios com metodologia lúdica.',
    tone: 'cream',
  },
];

export const VALUES = [
  'Compromisso com a arte',
  'Respeito e dedicação ao aluno e à família',
  'Constante aprimoramento pedagógico',
  'Desenvolvimento contínuo do profissional',
  'Expansão da criatividade',
  'Companheirismo em toda a jornada',
];

export const METHODOLOGY_PILLARS = [
  {
    number: '01',
    title: 'Ludicidade & Piaget',
    description: 'Práticas baseadas na ludicidade e nos princípios de J. Piaget, respeitando a etapa cognitiva e afetiva de cada aluno.',
    bg: 'bg-musicel-mint',
    accent: 'text-musicel-teal',
  },
  {
    number: '02',
    title: 'Dinâmicas Personalizadas',
    description: 'Atividades e conceitos planejados de acordo com a especificidade, o ritmo e o interesse de cada criança, jovem ou adulto.',
    bg: 'bg-musicel-peach-soft',
    accent: 'text-musicel-coral',
  },
  {
    number: '03',
    title: 'Psicomotricidade Aplicada',
    description: 'Otimização do aprendizado por meio de dinâmicas psicomotoras que conectam movimento, atenção, memória e emoção.',
    bg: 'bg-musicel-cream-soft',
    accent: 'text-amber-700',
  },
  {
    number: '04',
    title: 'Vivência Sensorial Completa',
    description: 'Integração ativa de audição, visão, coordenação motora, noção espacial e expressão corporal em cada encontro.',
    bg: 'bg-musicel-lavender-soft',
    accent: 'text-musicel-plum',
  },
];

export const CLINIC_SPECIALTIES = [
  {
    title: 'Neuropsicopedagogia',
    subtitle: 'Clínica & Institucional',
    description: 'Investigação e intervenção nos processos de aprendizagem, unindo neurociência, pedagogia e recursos lúdicos para potencializar funções cognitivas e executivas.',
    color: 'mint',
  },
  {
    title: 'Psicomotricidade',
    subtitle: 'Corpo, Ritmo & Movimento',
    description: 'Desenvolvimento da coordenação motora fina e ampla, lateralidade, equilíbrio e consciência corporal — bases fundamentais para leitura, escrita e performance musical.',
    color: 'peach',
  },
  {
    title: 'Fonoaudiologia',
    subtitle: 'Comunicação & Audição',
    description: 'Acompanhamento de linguagem, fala, processamento auditivo e expressão vocal, apoiando tanto o desenvolvimento escolar quanto a vivência musical.',
    color: 'cream',
  },
  {
    title: 'Psicologia',
    subtitle: 'Desenvolvimento Emocional',
    description: 'Acolhimento emocional e fortalecimento da autoestima, autonomia, vínculo social e regulação emocional para crianças, adolescentes e famílias.',
    color: 'lavender',
  },
];

export const MODALITIES = [
  {
    slug: 'musica',
    badge: 'Academia Musical',
    title: 'Música & Instrumentos',
    description: 'Aulas presenciais e online em diversos instrumentos — do primeiro acorde à formação profissionalizante — com quadro de horários flexível.',
    href: '/academia-musical',
    highlights: ['Órgão & Piano', 'Teclado & Violino', 'Flauta Doce & Musicalização', 'Aulas individuais e em grupo'],
    image: '/images/music-1.webp',
    tone: 'mint',
  },
  {
    slug: 'cursos',
    badge: 'Educadores & Online',
    title: 'Cursos & Capacitação',
    description: 'Formação continuada para professores, instrutores e educadores musicais através da metodologia própria “A Arte de Ensinar Encantando”.',
    href: '/cursos',
    highlights: ['Presencial & Online', 'Música na Educação Especial', 'Metodologia Lúdica Musicel', 'Certificação e vivência prática'],
    image: '/images/course-online-2.webp',
    tone: 'peach',
  },
  {
    slug: 'danca-desenho',
    badge: 'Expressão Artística',
    title: 'Dança & Desenho',
    description: 'Aulas complementares para expandir criatividade, expressão corporal, sensibilidade estética e coordenação motora em um só lugar.',
    href: '/teatro',
    highlights: ['Expressão corporal e ritmo', 'Percepção visual e criativa', 'Integração com outras artes', 'Turmas dinâmicas'],
    image: '/images/music-2.webp',
    tone: 'cream',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Bianca Camargo',
    location: 'Hortolândia / SP',
    role: 'Educadora Musical',
    quote:
      'É uma página comprometida com a educação musical, na verdade a Célia Santos é uma pessoa ímpar, super comprometida com o desenvolvimento do ser humano. Super recomendo!! Adoro!!',
  },
  {
    name: 'Hudson Souza',
    location: 'Rio de Janeiro / RJ',
    role: 'Aluno de Formação',
    quote:
      'Ao longo do treinamento, foi inevitável não pensar no perfil dos meus alunos. De imediato, o curso já me fez conhecer mais cada um deles, identificar as diferenças e me deu o “tom” de como trabalhar individualmente e coletivamente!',
  },
  {
    name: 'Clarinda',
    location: 'Rio de Janeiro / RJ',
    role: 'Participante de Encontro',
    quote:
      'Ainda estou sob os efeitos colaterais do nosso encontro, sentindo a vibração dos abraços e a virtude da última atividade. Serei sempre grata por tudo o que ouvimos e aprendemos — por sua dedicação, simplicidade e entusiasmo.',
  },
];

export const TEAM = [
  {
    name: 'Célia Santos',
    role: 'Diretora Pedagógica',
    image: '/images/team-celia.webp',
    bio: 'Educadora Musical, pedagoga, especialista em Educação Infantil, Psicomotricista e Neuropsicopedagoga. Idealizadora da metodologia lúdica do Instituto Musicel e autora dos materiais pedagógicos voltados à musicalização, ao ensino de órgão/piano/flauta e à formação de educadores em todo o Brasil.',
  },
  {
    name: 'Direção Geral',
    role: 'Diretor Geral',
    image: '/images/team-diretor.webp',
    bio: 'À frente da gestão estratégica e da estrutura das unidades, garantindo acolhimento às famílias, excelência no atendimento e crescimento sustentável do Instituto Musicel.',
  },
];
