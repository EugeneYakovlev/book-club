import type { Book } from '@/types/book'
import type { Member } from '@/types/member'

export const homeData = {
  books: [
    {
      id: 17,
      title: 'Чи мріють андроїди про електричних овець?',
      slug: 'chy-mriyut-androidy-pro-elektronnyh-ovec',
      author: 'Філіп К. Дік',
      cover: '/images/books/andro.webp',
      description: 'Коли Рік Декард, мисливець за головами, отримує завдання ліквідувати групу андроїдів «Нексус-6», що нелегально проникли на планету Земля, він сприймає це як подарунок долі, як свій шанс врешті-решт втілити заповітну мрію свого життя – стати власником справжньої живої тварини. Однак у цьому похмурому постапокаліптичному світі ніщо не є настільки простим, як видається, і місія Декарда швидко перетворюється на кошмарний заплутаний калейдоскоп подвійної гри та обману, де мисливець, сам того не помічаючи, поступово перетворюється на здобич…',
      currentlyReading: true,
      year: 1968,
      discussionDate: '12 Jan 2026',
    },
    {
      id: 16,
      title: 'Країна снігу',
      slug: 'kraina-sniku',
      author: 'Ясунарі Кавабата',
      cover: '/images/books/snow.webp',
      description: 'Японія 1930-х років. На засніжений провінційний курорт приїжджає столичний естет Шімамура. Він уповільнюється і безцільно спостерігає за життям навколо. Його почуття коливаються між двома жінками — гейшею Комако і мовчазною красунею Йоко. Невисловлена пристрасть і безмовна туга, заховані серед снігу та споглядальної втіхи, залишають фінал відкритим — у характерному для Кавабати стилі.',
      year: 1947,
      discussionDate: '11 Dec 2026',
      // beer: 3,
      ratings: [
        { memberId: 1, value: 3.78, label: '' },
        { memberId: 2, value: 2.99, label: '' },
        { memberId: 3, value: 3.25, label: '3+' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 15,
      title: 'Примха мерця',
      slug: 'prymkha-mertsia',
      description: 'Леді Стаббз та сер Джордж, власники шикарного маєтку в Девоні, організовують гру в удаване вбивство. Серед запрошених - Аріадна Олівер, відома авторка детективів. Вона підозрює, що під час гри може статися справжнє вбивство. Саме тому письменниця пропонує Еркюлю Пуаро супроводжувати її в Девон, і він погоджується.',
      author: 'Агата Крісті',
      cover: '/images/books/death.webp',
      year: 1956,
      discussionDate: '24 Nov 2026',
      // beer: 5,
      ratings: [
        { memberId: 1, value: 4.1, label: '' },
        { memberId: 2, value: 4.05, label: '' },
        { memberId: 3, value: 4, label: '' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 14,
      title: 'Згодом',
      slug: 'zghodom',
      description: 'Джеймі — в усьому звичайний хлопчик зі звичайної неповної сім’ї, крім одного. Він бачить мертвих і може розмовляти з ними. До того ж покійники мусять завжди чесно відповідати на його запитання. Мама наказувала нікому не розповідати про цю моторошну здібність, проте зберегти таємницю не вдалося. Відчайдушна детективка, мамина подруга, планує розкрити справу зловісного нью-йоркського терориста з допомогою хлопчика. Убивця вже відійшов у засвіти, а його бомба цокає десь у місті й ось-ось збере кривавий урожай. Джеймі може дізнатися, де він її заховав. Але цей мрець не схожий на інших...',
      author: 'Стівен Кінг',
      cover: '/images/books/king.webp',
      year: 2021,
      discussionDate: '29 Oct 2026',
      ratings: [
        { memberId: 1, value: 4, label: '' },
        { memberId: 2, value: 3.71, label: '' },
        { memberId: 3, value: 4, label: '' },
        { memberId: 4, value: 3.5, label: '' }
      ]
    },
    {
      id: 13,
      title: 'Листоноша завжди дзвонить двічі',
      slug: 'lystonosha-zavzhdy-dzvonyt-dvichi',
      description: 'Френк Чемберс - волоцюга, якого ніщо не втримує на одному місці. Нормальне життя - це надто велика відповідальність для нього. Проте одного дня в каліфорнійській забігайлівці Френку пропонують роботу. Брудну та нецікаву, але бодай якусь. Завдяки цьому в його житті як грім посеред ясного неба з’являється Кора. Вона настільки ж небезпечна, наскільки ідеальна.',
      author: 'Джеймс Кейн',
      cover: '/images/books/ringstwice.webp',
      year: 1934,
      discussionDate: '29 Sep 2026',
      ratings: [
        { memberId: 1, value: 3.73, label: '' },
        { memberId: 2, value: 3.33, label: '' },
        { memberId: 3, value: 3.75, label: '4-' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 12,
      title: 'Шахмати для дибілів',
      slug: 'shakhmaty-dlia-dybiliv',
      description: 'Cучасна українська проза з гострим інтелектуальним гумором, провокаційною мовою та метафізичним підтекстом. Книжка поєднує роман й філософський трилер, у якому шахи стають моделлю боротьби зі злом.',
      author: 'Михайло Бриних',
      cover: '/images/books/chess.webp',
      year: 2008,
      discussionDate: '3 Sep 2026',
      ratings: [
        { memberId: 1, value: 3.75, label: '' },
        { memberId: 2, value: 3.35, label: '' },
        { memberId: 3, value: 3.25, label: '3+' },
        { memberId: 4, value: 3, label: '' }
      ]
    },
    {
      id: 11,
      title: 'Поштамт',
      slug: 'postamp',
      description:
        'Понад дванадцять років свого життя Генрі Чинаскі змарнував на Поштову службу США. У світі, де для нього існує лише три задоволення — випивка, жінки й ставки на іподромі, він примудряється з похмілля щодня виповзати з ліжка, щоб тягати під дощем торби з листами, відбиваючись від злих собак і надокучливих старих, сортувати гори пошти й витримувати начальників-садистів і божевільних співробітників... Написаний 1971 року роман Чарльза Буковскі вже давно став класикою американської літератури.',
      author: 'Чарльз Буковскі',
      cover: '/images/books/postoffice.webp',
      year: 1971,
      discussionDate: '20 Aug 2026',
      ratings: [
        { memberId: 1, value: 3.72, label: '' },
        { memberId: 2, value: 2.98, label: '' },
        { memberId: 3, value: 4, label: '' },
        { memberId: 4, value: 3, label: '' }
      ]
    },
    {
      id: 10,
      title: 'Троє в човні, якщо не рахувати собаки',
      slug: 'three-men-in-a-boat',
      author: 'Джером Клапка Джером',
      cover: '/images/books/boa.webp',
      year: 1889,
      discussionDate: '28 Jul 2026',
      ratings: [
        { memberId: 1, value: 4.25, label: '4+' },
        { memberId: 2, value: 3.95, label: '' },
        { memberId: 3, value: 3.25, label: '3+' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 9,
      title: 'Про мишей і людей',
      slug: 'of-mice-and-men',
      author: 'Джон Стейнбек',
      cover: '/images/books/mice.webp',
      year: 1937,
      discussionDate: '23 Jun 2026',
      ratings: [
        { memberId: 1, value: 3.55, label: '' },
        { memberId: 2, value: 3.81, label: '' },
        { memberId: 3, value: 3.25, label: '3+' },
        { memberId: 4, value: 3, label: '' }
      ]
    },
    {
      id: 8,
      title: 'Путівник по Галактиці для космотуристів',
      slug: 'hitchhikers-guide-to-the-galaxy',
      author: 'Дуглас Адамс',
      cover: '/images/books/hit.webp',
      year: 1979,
      discussionDate: '19 May 2026',
      ratings: [
        { memberId: 1, value: 4.42, label: '' },
        { memberId: 2, value: 4.2, label: '' },
        { memberId: 3, value: 4.25, label: '4+' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 7,
      title: 'Аліса в Країні Див',
      slug: 'alice-in-wonderland',
      author: 'Льюїс Керрол',
      cover: '/images/books/alice.webp',
      year: 1872,
      discussionDate: '28 Apr 2026',
      ratings: [
        { memberId: 1, value: 3.5, label: '' },
        { memberId: 2, value: 2.49, label: '' },
        { memberId: 3, value: 3, label: '' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 6,
      title: 'Планета Мавп',
      slug: 'planet-of-the-apes',
      author: "П'єр Буль",
      cover: '/images/books/planet.webp',
      year: 1963,
      discussionDate: '31 Mar 2026',
      ratings: [
        { memberId: 1, value: 3.98, label: '' },
        { memberId: 2, value: 3.85, label: '' },
        { memberId: 3, value: 4, label: '' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 5,
      title: 'Убивство Роджера Екройда',
      slug: 'murder-of-roger-ackroyd',
      author: 'Агата Крісті',
      cover: '/images/books/rog.webp',
      year: 1926,
      discussionDate: '10 Mar 2026', // взято кінцеву дату з 24.02.26 / 10.03.26
      ratings: [
        { memberId: 1, value: 4, label: '' },
        { memberId: 2, value: 3.75, label: '' },
        { memberId: 3, value: 4.25, label: '4+' },
        { memberId: 4, value: 5, label: '' }
      ]
    },
    {
      id: 4,
      title: 'Маленький принц',
      slug: 'the-little-prince',
      author: 'Антуан де Сент-Екзюпері',
      cover: '/images/books/prince.webp',
      year: 1943,
      discussionDate: '02 Feb 2026',
      ratings: [
        { memberId: 1, value: 5, label: '' },
        { memberId: 2, value: 4.95, label: '' },
        { memberId: 3, value: 5, label: '' },
        { memberId: 4, value: 5, label: '' }
      ]
    },
    {
      id: 3,
      title: 'Різдвяна історія',
      slug: 'a-christmas-carol',
      author: 'Чарльз Діккенс',
      cover: '/images/books/carol.webp',
      year: 1843,
      discussionDate: '20 Jan 2026',
      ratings: [
        { memberId: 1, value: 4.78, label: '' },
        { memberId: 2, value: 4.21, label: '' },
        { memberId: 3, value: 4.25, label: '4+' },
        { memberId: 4, value: 5, label: '' }
      ]
    },
    {
      id: 2,
      title: 'Ніч у самотньому жовтні',
      slug: 'a-night-in-the-lonesome-october',
      author: 'Роджер Желязни',
      cover: '/images/books/oct.webp',
      year: 1993,
      discussionDate: '12 Dec 2025',
      ratings: [
        { memberId: 1, value: 4.25, label: '4+' },
        { memberId: 2, value: 4.58, label: '' },
        { memberId: 3, value: 4.75, label: '5-' },
        { memberId: 4, value: 4, label: '' }
      ]
    },
    {
      id: 1,
      title: 'Чужий',
      slug: 'the-stranger',
      author: 'Альбер Камю',
      cover: '/images/books/str.webp',
      year: 1942,
      discussionDate: '25 Oct 2025',
      ratings: [
        { memberId: 1, value: 4, label: '' },
        { memberId: 2, value: 3, label: '' },
        { memberId: 3, value: 3.75, label: '4-' },
        { memberId: 4, value: 2.7, label: '2-3, ну 3' }
      ]
    }
  ],

  members: [
    {
      id: 1,
      slug: 'eugene',
      role: 'валет головний',
      name: 'Юджин',
      pic: '/images/members/p1.webp'
    },
    {
      id: 2,
      slug: 'yura',
      role: 'валет детектив',
      name: 'Юра',
      pic: '/images/members/p2.webp'
    },
    {
      id: 3,
      slug: 'kolya',
      role: 'валет по дедлайнам (бубновий)',
      name: 'Коля',
      pic: '/images/members/p3.webp'
    },
    {
      id: 4,
      slug: 'max',
      role: 'валет критик',
      name: 'Макс',
      pic: '/images/members/p4.webp'
    }
  ]
} satisfies { books: Book[]; members: Member[] }
