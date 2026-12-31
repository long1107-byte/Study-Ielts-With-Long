/* ==========================================================================
   Study IELTS With Long — Part 1 Supplementary Frames (Real Exam Mode)
   Per upgrade spec §4.4 (31/12/2026):
   Group A (Work/Study): A1, A2, A3
   Group B (Home/Hometown): B1, B2, B3
   Smart selector skips any frame that overlaps the selected topic.
   ========================================================================== */
(function () {
  'use strict';

  var FRAMES_A = [
    {
      id: 'A1',
      lead: "Let's talk about what you do.",
      keywords: ['work', 'study', 'student', 'career', 'job', 'office', 'remote'],
      questions: [
        'Do you work or are you a student?',
        'Why did you choose that job or subject?',
        'What do you enjoy most about it?',
        'Is there anything you would like to change about it?'
      ]
    },
    {
      id: 'A2',
      lead: "Let's talk about what you do.",
      keywords: ['routine', 'busy', 'schedule', 'time', 'day'],
      questions: [
        'What do you usually do on a normal day at work or at school?',
        'Which part of the day do you find the busiest?',
        'Do you prefer working or studying alone, or with other people?',
        'What would you like to do in the next few years?'
      ]
    },
    {
      id: 'A3',
      lead: "Let's talk about what you do.",
      keywords: ['field', 'career', 'difficult', 'future'],
      questions: [
        'Are you working or studying at the moment?',
        'Was it easy for you to decide what to do?',
        'What is the most difficult thing about your work or studies?',
        'Do you think you will continue in the same field?'
      ]
    }
  ];

  var FRAMES_B = [
    {
      id: 'B1',
      lead: "Now let's talk about where you live.",
      keywords: ['hometown', 'neighbourhood', 'neighborhood', 'city', 'town'],
      questions: [
        'Where is your hometown?',
        'What do you like most about it?',
        'Has it changed much in recent years?',
        'Would you like to live there in the future?'
      ]
    },
    {
      id: 'B2',
      lead: "Now let's talk about where you live.",
      keywords: ['home', 'house', 'flat', 'bedroom', 'room', 'smart-living'],
      questions: [
        'Do you live in a house or a flat?',
        'Which room do you spend the most time in?',
        'Is there anything you would like to change about your home?',
        'What is the area around your home like?'
      ]
    },
    {
      id: 'B3',
      lead: "Now let's talk about where you live.",
      keywords: ['area', 'fun', 'young', 'transport', 'commute'],
      questions: [
        'How long have you lived where you are now?',
        'What can people do for fun in your area?',
        'Is it a good place for young people?',
        'How do you usually get around there?'
      ]
    }
  ];

  function pickNonOverlapping(pool, topicText) {
    var low = String(topicText || '').toLowerCase();
    var safe = pool.filter(function (f) {
      return !f.keywords.some(function (k) {
        return low.indexOf(k) !== -1 && (f.id === 'B1' && (k === 'hometown' || k === 'neighbourhood' || k === 'neighborhood') || f.id === 'B2' && (k === 'bedroom' || k === 'home' || k === 'smart-living') || f.id === 'A1' && (k === 'career' || k === 'remote'));
      });
    });
    var list = safe.length ? safe : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function selectPart1Frames(topic) {
    var p1Questions = (topic && topic.part1 && Array.isArray(topic.part1.questions)) ? topic.part1.questions : [];
    var p1Topic = (topic && topic.part1 && topic.part1.topic) ? topic.part1.topic : '';
    var blob = [
      topic && topic.id || '',
      topic && topic.title || '',
      topic && topic.category || '',
      p1Topic,
      p1Questions.join(' ')
    ].join(' ');
    var a = pickNonOverlapping(FRAMES_A, blob);
    var b = pickNonOverlapping(FRAMES_B, blob);
    return [a, b];
  }

  window.Part1Frames = {
    FRAMES_A: FRAMES_A,
    FRAMES_B: FRAMES_B,
    selectPart1Frames: selectPart1Frames
  };
})();
