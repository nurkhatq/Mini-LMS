const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.testAnswer.deleteMany();
  await prisma.testAttempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.test.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@minilms.com',
      password: hashedPassword,
      firstName: 'Администратор',
      lastName: 'Пользователь',
      role: 'ADMIN',
      bio: 'Системный администратор с полным доступом ко всем функциям.',
    },
  });

  const teacher1 = await prisma.user.create({
    data: {
      email: 'john.smith@minilms.com',
      password: hashedPassword,
      firstName: 'Иван',
      lastName: 'Смирнов',
      role: 'TEACHER',
      bio: 'Профессор компьютерных наук с более чем 10-летним опытом преподавания.',
    },
  });

  const teacher2 = await prisma.user.create({
    data: {
      email: 'sarah.jones@minilms.com',
      password: hashedPassword,
      firstName: 'Сара',
      lastName: 'Джонс',
      role: 'TEACHER',
      bio: 'Эксперт по веб-разработке и увлеченный педагог.',
    },
  });

  const students = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@student.com',
        password: hashedPassword,
        firstName: 'Алиса',
        lastName: 'Иванова',
        role: 'STUDENT',
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob@student.com',
        password: hashedPassword,
        firstName: 'Борис',
        lastName: 'Петров',
        role: 'STUDENT',
      },
    }),
    prisma.user.create({
      data: {
        email: 'charlie@student.com',
        password: hashedPassword,
        firstName: 'Чарли',
        lastName: 'Браун',
        role: 'STUDENT',
      },
    }),
  ]);

  console.log('✅ Users created');

  // Create courses
  const course1 = await prisma.course.create({
    data: {
      title: 'Введение в веб-разработку',
      description: 'Изучите основы веб-разработки, включая HTML, CSS и JavaScript. Идеально подходит для начинающих, которые хотят начать свой путь в веб-разработке.',
      category: 'Веб-разработка',
      level: 'Beginner',
      duration: 40,
      instructorId: teacher1.id,
      published: true,
    },
  });

  const course2 = await prisma.course.create({
    data: {
      title: 'Продвинутый React и Next.js',
      description: 'Освойте современные паттерны React, хуки и фреймворк Next.js. Создавайте готовые к продакшену приложения с серверным рендерингом и статической генерацией.',
      category: 'Веб-разработка',
      level: 'Advanced',
      duration: 60,
      instructorId: teacher2.id,
      published: true,
    },
  });

  const course3 = await prisma.course.create({
    data: {
      title: 'Python для Data Science',
      description: 'Полное руководство по использованию Python для анализа данных, визуализации и машинного обучения. Изучите pandas, numpy, matplotlib и scikit-learn.',
      category: 'Data Science',
      level: 'Intermediate',
      duration: 50,
      instructorId: teacher1.id,
      published: true,
    },
  });

  const course4 = await prisma.course.create({
    data: {
      title: 'Основы UI/UX дизайна',
      description: 'Изучите принципы дизайна пользовательского интерфейса и пользовательского опыта. Создавайте красивые и функциональные дизайны, используя стандартные инструменты индустрии.',
      category: 'Дизайн',
      level: 'Beginner',
      duration: 35,
      instructorId: teacher2.id,
      published: true,
    },
  });

  const course5 = await prisma.course.create({
    data: {
      title: 'Управление базами данных с PostgreSQL',
      description: 'Освойте проектирование баз данных, SQL-запросы и администрирование PostgreSQL. Научитесь создавать эффективные и масштабируемые системы баз данных.',
      category: 'Базы данных',
      level: 'Intermediate',
      duration: 45,
      instructorId: teacher1.id,
      published: true,
    },
  });

  console.log('✅ Courses created');

  // Create lessons for course 1
  await Promise.all([
    prisma.lesson.create({
      data: {
        courseId: course1.id,
        title: 'Введение в HTML',
        content: 'HTML (HyperText Markup Language) — это стандартный язык разметки для веб-страниц. Узнайте о тегах, элементах и структуре HTML-документов.',
        order: 1,
        duration: 45,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course1.id,
        title: 'Основы CSS и стилизация',
        content: 'CSS (Cascading Style Sheets) используется для стилизации и компоновки веб-страниц. Узнайте о селекторах, свойствах и блочной модели.',
        order: 2,
        duration: 60,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course1.id,
        title: 'Основы JavaScript',
        content: 'JavaScript — это язык программирования для веба. Узнайте о переменных, функциях, событиях и манипуляции DOM.',
        order: 3,
        duration: 90,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course1.id,
        title: 'Адаптивный веб-дизайн',
        content: 'Создавайте веб-сайты, которые работают на всех устройствах, используя техники адаптивного дизайна, медиа-запросы и гибкие макеты.',
        order: 4,
        duration: 75,
      },
    }),
  ]);

  // Create lessons for course 2
  await Promise.all([
    prisma.lesson.create({
      data: {
        courseId: course2.id,
        title: 'Глубокое погружение в React Hooks',
        content: 'Освойте useState, useEffect, useContext и пользовательские хуки. Изучите лучшие практики управления состоянием в React-приложениях.',
        order: 1,
        duration: 90,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course2.id,
        title: 'Next.js App Router',
        content: 'Понимайте новый App Router в Next.js 13+. Узнайте о серверных компонентах, макетах и паттернах получения данных.',
        order: 2,
        duration: 120,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course2.id,
        title: 'Оптимизация производительности',
        content: 'Оптимизируйте ваши React-приложения для продакшена. Узнайте о разделении кода, ленивой загрузке и мониторинге производительности.',
        order: 3,
        duration: 85,
      },
    }),
  ]);

  // Create lessons for course 3
  await Promise.all([
    prisma.lesson.create({
      data: {
        courseId: course3.id,
        title: 'Основы Python для Data Science',
        content: 'Введение в программирование на Python с акцентом на приложения для науки о данных. Узнайте о типах данных, управлении потоком и функциях.',
        order: 1,
        duration: 60,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course3.id,
        title: 'Pandas и манипуляция данными',
        content: 'Освойте библиотеку pandas для манипуляции данными. Узнайте о DataFrame, Series и методах очистки данных.',
        order: 2,
        duration: 90,
      },
    }),
    prisma.lesson.create({
      data: {
        courseId: course3.id,
        title: 'Визуализация данных',
        content: 'Создавайте убедительные визуализации с помощью matplotlib и seaborn. Научитесь рассказывать истории с данными через диаграммы и графики.',
        order: 3,
        duration: 75,
      },
    }),
  ]);

  console.log('✅ Lessons created');

  // Create tests for courses
  const test1 = await prisma.test.create({
    data: {
      courseId: course1.id,
      title: 'Тест по основам веб-разработки',
      description: 'Проверьте свои знания HTML, CSS и основ JavaScript',
      duration: 30,
      passingScore: 70,
      createdBy: teacher1.id,
      published: true,
      questions: {
        create: [
          {
            question: 'Что означает HTML?',
            options: [
              'Hyper Text Markup Language (Язык гипертекстовой разметки)',
              'High Tech Modern Language (Современный высокотехнологичный язык)',
              'Home Tool Markup Language (Язык разметки домашних инструментов)',
              'Hyperlinks and Text Markup Language (Язык гиперссылок и текстовой разметки)',
            ],
            correctAnswer: 0,
            points: 1,
            order: 1,
          },
          {
            question: 'Какое CSS свойство используется для изменения цвета текста?',
            options: ['text-color', 'color', 'font-color', 'text-style'],
            correctAnswer: 1,
            points: 1,
            order: 2,
          },
          {
            question: 'Какой правильный синтаксис для подключения внешнего JavaScript файла?',
            options: [
              '<script href="app.js">',
              '<script name="app.js">',
              '<script src="app.js">',
              '<script file="app.js">',
            ],
            correctAnswer: 2,
            points: 1,
            order: 3,
          },
          {
            question: 'Какой из следующих типов НЕ является типом данных JavaScript?',
            options: ['String', 'Boolean', 'Float', 'Undefined'],
            correctAnswer: 2,
            points: 1,
            order: 4,
          },
          {
            question: 'Что означает CSS?',
            options: [
              'Cascading Style Sheets (Каскадные таблицы стилей)',
              'Creative Style Sheets (Креативные таблицы стилей)',
              'Computer Style Sheets (Компьютерные таблицы стилей)',
              'Colorful Style Sheets (Красочные таблицы стилей)',
            ],
            correctAnswer: 0,
            points: 1,
            order: 5,
          },
        ],
      },
    },
  });

  const test2 = await prisma.test.create({
    data: {
      courseId: course2.id,
      title: 'Тестирование по React и Next.js',
      description: 'Продвинутый тест по React hooks и функциям Next.js',
      duration: 45,
      passingScore: 75,
      createdBy: teacher2.id,
      published: true,
      questions: {
        create: [
          {
            question: 'Какой хук используется для побочных эффектов в React?',
            options: ['useState', 'useEffect', 'useContext', 'useReducer'],
            correctAnswer: 1,
            points: 2,
            order: 1,
          },
          {
            question: 'Какой метод рендеринга используется по умолчанию в Next.js 13+ App Router?',
            options: [
              'Рендеринг на стороне клиента',
              'Рендеринг на стороне сервера',
              'Статическая генерация',
              'Инкрементальная статическая регенерация',
            ],
            correctAnswer: 1,
            points: 2,
            order: 2,
          },
          {
            question: 'Какой метод используется для получения данных в серверных компонентах?',
            options: ['useEffect', 'getServerSideProps', 'fetch', 'useSWR'],
            correctAnswer: 2,
            points: 2,
            order: 3,
          },
        ],
      },
    },
  });

  console.log('✅ Tests created');

  // Create enrollments
  await Promise.all([
    prisma.enrollment.create({
      data: {
        userId: students[0].id,
        courseId: course1.id,
        progress: 50,
      },
    }),
    prisma.enrollment.create({
      data: {
        userId: students[0].id,
        courseId: course3.id,
        progress: 25,
      },
    }),
    prisma.enrollment.create({
      data: {
        userId: students[1].id,
        courseId: course1.id,
        progress: 100,
        completedAt: new Date(),
      },
    }),
    prisma.enrollment.create({
      data: {
        userId: students[1].id,
        courseId: course2.id,
        progress: 30,
      },
    }),
    prisma.enrollment.create({
      data: {
        userId: students[2].id,
        courseId: course1.id,
        progress: 75,
      },
    }),
  ]);

  console.log('✅ Enrollments created');

  // Create notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: students[0].id,
        title: 'Добро пожаловать в Mini LMS!',
        message: 'Начните свой путь обучения сегодня. Исследуйте наши курсы и запишитесь на свой первый курс.',
        type: 'INFO',
      },
    }),
    prisma.notification.create({
      data: {
        userId: students[1].id,
        title: 'Курс завершен!',
        message: 'Поздравляем с завершением курса "Введение в веб-разработку"!',
        type: 'SUCCESS',
      },
    }),
  ]);

  console.log('✅ Notifications created');

  console.log('🎉 Database seeded successfully!');
  console.log('\n📝 Test credentials:');
  console.log('Admin: admin@minilms.com / password123');
  console.log('Teacher: john.smith@minilms.com / password123');
  console.log('Teacher: sarah.jones@minilms.com / password123');
  console.log('Student: alice@student.com / password123');
  console.log('Student: bob@student.com / password123');
  console.log('Student: charlie@student.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
