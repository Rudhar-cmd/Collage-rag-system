const technicalTopics = [
  {
    topic: "JavaScript",
    pattern: /\bjavascript\b/i,
    questions: [
      {
        prompt: "How does JavaScript handle asynchronous work? Explain the event loop and give an example using a promise or async/await.",
        answer: "JavaScript runs synchronous code on the call stack. When the stack is empty, the event loop runs promise continuations before the next task. For example, await fetch() pauses the async function while the browser handles I/O, then resumes it so I can check the response and update the UI."
      },
      {
        prompt: "Walk through how you would debug a JavaScript feature that fails only in the browser.",
        answer: "I would reproduce the issue in the affected browser, inspect the console and network requests, and step through the event handler with a breakpoint. I would compare inputs and feature support against a working browser, then test the fix in both."
      },
      {
        prompt: "How would you design an asynchronous JavaScript function that handles loading, errors, and repeated requests?",
        answer: "I would track idle, loading, success, and error states, check failed HTTP responses, and clear loading in a finally block. For repeated requests, I would cancel the previous request or ignore its result so a slow response cannot overwrite newer data."
      }
    ]
  },
  {
    topic: "TypeScript",
    pattern: /\btypescript\b/i,
    questions: [
      {
        prompt: "How do TypeScript types help prevent bugs? Give an example of a type or interface you would use in an application.",
        answer: "Types catch mismatches during development. For example, a User type with id: string and displayName: string prevents me from passing a numeric ID to a function that expects a string. I would still validate incoming JSON at runtime."
      },
      {
        prompt: "When would you use a union, generic, or interface in TypeScript? Describe a practical use case.",
        answer: "I would use a union for a known set of states such as loading, success, or error, a generic for a reusable response type that keeps the payload type, and an interface to describe the properties a User object exposes."
      },
      {
        prompt: "How would you migrate a JavaScript module to TypeScript while reducing type errors safely?",
        answer: "I would start with a small module, describe its inputs and outputs, and narrow unknown values at runtime boundaries. Then I would run the type checker and existing tests before migrating its callers."
      }
    ]
  },
  {
    topic: "Python",
    pattern: /\bpython\b/i,
    questions: [
      {
        prompt: "When would you use a list, tuple, or dictionary in Python? Explain your choice with a practical example.",
        answer: "I would use a list for an ordered, editable collection such as pending tasks, a tuple for a fixed pair such as coordinates, and a dictionary to look up records by key, such as students by ID."
      },
      {
        prompt: "How would you diagnose and fix a slow Python function that processes a large collection?",
        answer: "I would profile the function using representative data before changing it. If repeated list searches dominate, I would build a set or dictionary for fast lookups, then compare runtime and memory and verify that the output stays correct."
      },
      {
        prompt: "Explain how you would structure a Python class or function to make it testable and easy to maintain.",
        answer: "I would give each function a focused job and pass dependencies, such as a data source, as arguments. I would keep calculations separate from file or network access so I could test them with small inputs, including empty and invalid cases."
      }
    ]
  },
  {
    topic: "Java",
    pattern: /\bjava\b/i,
    questions: [
      {
        prompt: "What is the difference between an interface and an abstract class in Java, and when would you choose each?",
        answer: "I would use an interface to define a capability such as PaymentProcessor across unrelated classes. I would use an abstract class when related implementations share state, construction logic, or a base implementation. A Java class can implement multiple interfaces and extend one class."
      }
    ]
  },
  {
    topic: "Spring Boot",
    pattern: /\bspring[ -]boot\b/i,
    questions: [
      {
        prompt: "How would you structure a Spring Boot application that serves an HTTP API?",
        answer: "I would use a controller for the HTTP request and validation, a service for business rules, and a repository for data access. I would inject dependencies through constructors and test business rules separately from the HTTP and database integration."
      }
    ]
  },
  {
    topic: "C++",
    pattern: /\bc\+\+(?=[^a-z0-9]|$)/i,
    questions: [
      {
        prompt: "What is the difference between stack and heap memory in C++? How do you manage an object's lifetime?",
        answer: "A local object with automatic storage duration usually lives on the stack and is destroyed when its scope ends. Dynamically allocated data can outlive that scope. I would use RAII, such as a scoped std::unique_ptr, to release an owned resource automatically."
      }
    ]
  },
  {
    topic: "C#",
    pattern: /\bc#(?=[^a-z0-9]|$)/i,
    questions: [
      {
        prompt: "What is the difference between a value type and a reference type in C#? Give an example of each.",
        answer: "Assignment copies a value type, such as an int, by value. Assignment of a reference type, such as a List<int>, copies the reference, so both variables can refer to the same list and observe changes to it."
      }
    ]
  },
  {
    topic: "SQL",
    pattern: /\bsql\b/i,
    questions: [
      {
        prompt: "How would you join data from two related tables and summarize it? Explain which join and aggregate functions you would use.",
        answer: "To count orders per customer, I would join customers to orders on customer_id and group by the customer ID. I would use LEFT JOIN to keep customers with zero orders and COUNT(orders.id) so those customers show zero."
      }
    ]
  },
  {
    topic: "React",
    pattern: /\breact(?:\.js)?\b/i,
    questions: [
      {
        prompt: "How do props and state differ in React? Describe how you would update a component when a user interacts with it.",
        answer: "Props are inputs passed from a parent, while state holds values the component updates. In a search box, I would store the query in state and call its setter in the input’s onChange handler so React renders the updated value."
      }
    ]
  },
  {
    topic: "Node.js",
    pattern: /\bnode(?:\.js|js)\b/i,
    questions: [
      {
        prompt: "How does Node.js handle many I/O requests without blocking? When might CPU-heavy work cause a problem?",
        answer: "Node.js runs JavaScript callbacks on an event loop while the operating system or a worker pool handles I/O. A long synchronous calculation blocks that loop and delays other requests, so I would move CPU-heavy work to a worker thread or separate process."
      }
    ]
  },
  {
    topic: "REST APIs",
    pattern: /\brest(?:ful)?\s+apis?\b/i,
    questions: [
      {
        prompt: "How would you design an update endpoint in a REST API? Discuss the HTTP method, status codes, and input validation.",
        answer: "I would use PATCH for a partial update, validate the fields, and check that the caller can update the resource. I would return 200 with the updated record or 204 with no body, 400 for invalid input, and 404 for a missing record."
      }
    ]
  },
  {
    topic: "MongoDB",
    pattern: /\bmongodb\b/i,
    questions: [
      {
        prompt: "How would you model related data in MongoDB, and what factors would guide embedding versus referencing documents?",
        answer: "I would embed small, bounded data that is usually read together, such as an order’s shipping address. I would use references for data that grows independently or is shared across many documents, then weigh query cost and update consistency."
      }
    ]
  },
  {
    topic: "PostgreSQL",
    pattern: /\bpostgres(?:ql)?\b/i,
    questions: [
      {
        prompt: "What is an index in PostgreSQL, and how can it improve or hurt query performance?",
        answer: "An index can speed up a selective filter or join by reducing how much data PostgreSQL examines. It costs storage and adds work to writes. I would compare query plans on representative data before adding it."
      }
    ]
  },
  {
    topic: "AWS",
    pattern: /\baws\b|amazon web services/i,
    questions: [
      {
        prompt: "How would you deploy a small web application on AWS and keep its credentials and configuration secure?",
        answer: "For a small app I would choose a managed application service and use a managed database if needed. I would give the app a least-privilege IAM role, keep secrets in a managed secret store, configure HTTPS, and verify the deployment with health checks and logs."
      }
    ]
  },
  {
    topic: "Azure",
    pattern: /\bazure\b/i,
    questions: [
      {
        prompt: "How would you deploy a small web application on Azure and monitor whether it is running correctly?",
        answer: "I would deploy the app to Azure App Service, configure environment settings, and use a managed identity to access secrets. I would monitor requests and errors through Application Insights and configure an alert for persistent failures."
      }
    ]
  },
  {
    topic: "Docker",
    pattern: /\bdocker\b/i,
    questions: [
      {
        prompt: "What problem does Docker solve? Walk through how you would package an application and its dependencies in an image.",
        answer: "Docker packages an app and its dependencies into a repeatable environment. I would write a Dockerfile with a suitable pinned base image, install dependencies, copy the app, set its startup command, and run the built image locally to check that it starts and serves requests."
      }
    ]
  },
  {
    topic: "Kubernetes",
    pattern: /\bkubernetes\b|\bk8s\b/i,
    questions: [
      {
        prompt: "What is the role of a Kubernetes Deployment and Service when running an application?",
        answer: "A Deployment maintains the desired replicas and manages rollouts. A Service gives matching Pods a stable address and routes traffic to them as Pods are replaced. Labels connect the Service to the Pods."
      }
    ]
  },
  {
    topic: "Git",
    pattern: /\bgit\b/i,
    questions: [
      {
        prompt: "How would you resolve a merge conflict in Git and verify that the final changes are correct?",
        answer: "I would inspect the conflicting files and the intent of both changes, edit the sections into the intended result, and remove the conflict markers. Then I would review the diff, run the relevant tests, and stage the resolved files before completing the merge."
      }
    ]
  },
  {
    topic: "Linux",
    pattern: /\blinux\b/i,
    questions: [
      {
        prompt: "A service is running slowly on a Linux machine. Which commands or logs would you inspect first, and why?",
        answer: "I would check service logs and recent changes first, then use tools such as top, free, and df to narrow down CPU, memory, or storage pressure. I would compare those observations with request latency before choosing a fix."
      }
    ]
  },
  {
    topic: "Networking",
    pattern: /\bnetwork(?:ing|s)?\b/i,
    questions: [
      {
        prompt: "A web application is unreachable from a user's machine. How would you narrow down whether the issue is DNS, network, or application related?",
        answer: "I would check whether the hostname resolves, whether the client can establish a connection to the service port, and whether an HTTP request succeeds. Those checks help distinguish DNS, connectivity, and application issues. I would compare with a known-good client if available."
      }
    ]
  },
  {
    topic: "Cyber Security",
    pattern: /\bcyber(?:security| security)?\b|\binformation security\b|\bsecurity analyst\b|\bsoc analyst\b/i,
    questions: [
      {
        prompt: "How would you investigate a suspicious login or possible account compromise, from detection through containment?",
        answer: "I would review sign-in logs, device information, MFA events, and recent account activity. If the evidence points to compromise, I would revoke sessions, secure the account, and check related activity while documenting the timeline."
      },
      {
        prompt: "Explain the difference between prevention, detection, and response controls for a common cyber attack.",
        answer: "For a phishing attempt, MFA helps prevent account compromise, unusual sign-in alerts help detect it, and revoking suspicious sessions helps contain it. I would evaluate how much each control reduces risk and how the response team can verify that it worked."
      },
      {
        prompt: "How would you explain a cyber-security risk and its business impact to a non-technical manager?",
        answer: "I would explain which business process is affected, how likely disruption is, and what the impact would be. For example, unauthorized access to a shared account could expose student records, so I would propose access changes and describe the effort and expected benefit."
      }
    ]
  },
  {
    topic: "Network Security",
    pattern: /\bnetwork security\b|\bfirewall(?:s)?\b|\bids\b|\bips\b|\bvpn\b/i,
    questions: [
      {
        prompt: "How would you troubleshoot a network security alert using logs, packet data, and endpoint context?",
        answer: "I would start with the alert time and source and destination addresses, compare firewall or flow logs with an approved traffic baseline, and check which endpoint process made the connection. I would document the evidence before recommending containment."
      },
      {
        prompt: "Explain how segmentation, firewalls, VPNs, and monitoring work together to limit an attack.",
        answer: "Segmentation limits which systems can reach one another. Firewalls enforce those boundaries, VPNs protect approved remote connections, and monitoring spots unexpected traffic so the team can investigate."
      },
      {
        prompt: "How would you design a secure network connection between an application and a third-party service?",
        answer: "I would allow only the required traffic, authenticate both parties as appropriate, use TLS, and keep integration credentials in a secret store. I would monitor failures and traffic changes and review the access as the integration evolves."
      }
    ]
  },
  {
    topic: "SIEM",
    pattern: /\bsiem\b|\bsplunk\b|\bqradar\b|\bsentinel\b|\belastic security\b/i,
    questions: [
      {
        prompt: "How would you write and tune a SIEM rule for repeated failed login attempts?",
        answer: "I would group failed sign-in events by account and source within a short window. I would test the alert against historical events, review false positives with analysts, and adjust thresholds or add context such as a subsequent successful login."
      },
      {
        prompt: "Which fields would you correlate during a suspected account takeover investigation?",
        answer: "I would correlate timestamps, account and session IDs, source addresses, devices, MFA results, and any account changes after sign-in. Consistent time zones and identifiers help assemble a reliable timeline."
      },
      {
        prompt: "How would you reduce false positives in a high-volume SIEM rule?",
        answer: "I would review a sample of false positives and look for recurring causes such as a known service or misconfigured client. I would narrow exceptions to those cases, then check against historical incidents to see whether the rule still catches suspicious activity."
      }
    ]
  },
  {
    topic: "Incident Response",
    pattern: /\bincident response\b|\bforensic(?:s)?\b|\bthreat hunting\b|\bsoc\b/i,
    questions: [
      {
        prompt: "Walk through your priorities after detecting ransomware on one workstation.",
        answer: "I would isolate the affected workstation, notify the incident lead, and preserve relevant evidence. Then I would check whether other endpoints are affected, remove the cause, and verify a clean recovery before restoring access."
      },
      {
        prompt: "How would you preserve evidence during an incident without interrupting an organization's critical work?",
        answer: "I would coordinate with the system owner, collect time-stamped logs and other evidence using approved tools, and record who handled it. Where uptime matters, I would favor collection methods that minimize service disruption and agree on any downtime."
      },
      {
        prompt: "What belongs in an incident timeline, and how would you communicate findings to technical and management teams?",
        answer: "I would record times, sources, observations, and response actions separately from hypotheses. Engineers need evidence and affected systems, while management needs impact, containment status, and upcoming decisions."
      }
    ]
  },
  {
    topic: "Vulnerability Assessment",
    pattern: /\bvulnerabilit(?:y|ies)\b|\bpenetration testing\b|\bpen[- ]?test(?:ing)?\b|\bvapt\b/i,
    questions: [
      {
        prompt: "How would you identify, validate, and prioritize vulnerabilities in a web application?",
        answer: "I would confirm the authorized scope, review configuration and scan findings, and check whether each finding affects a component actually in use. I would prioritize fixes by exposure, asset importance, and business impact."
      },
      {
        prompt: "What is the difference between a vulnerability scan and a penetration test?",
        answer: "A vulnerability scan flags potential weaknesses automatically. A penetration test is a scoped human assessment that evaluates the real impact of weaknesses. Both need clear authorization, and findings should include remediation guidance."
      },
      {
        prompt: "How would you safely retest a vulnerability after remediation?",
        answer: "I would verify the patched version or control in an approved environment and rerun the relevant defensive check. I would also confirm the expected functionality still works and document the result."
      }
    ]
  },
  {
    topic: "Identity & Access",
    pattern: /\biam\b|\bidentity(?: and| &|\/) ?access\b|\bauthorization\b|\bauthentication\b|\bactive directory\b|\bsso\b|\bmfa\b/i,
    questions: [
      {
        prompt: "How would you implement least privilege for employee, contractor, and administrator accounts?",
        answer: "I would grant permissions based on job duties, use time-limited access for contractors, and require separate accounts and MFA for administration. I would log changes and review or remove access when roles change."
      },
      {
        prompt: "How would you investigate and contain a compromised privileged account?",
        answer: "I would revoke active sessions, secure the account, and review sign-in and administration logs for unauthorized changes. Then I would audit affected permissions and restore access only after verification."
      },
      {
        prompt: "Compare role-based, attribute-based, and just-in-time access control.",
        answer: "Role-based access grants permissions by job role, while attribute-based access considers context such as resource sensitivity or device status. Just-in-time access grants elevated privileges for a limited period when approved."
      }
    ]
  },
  {
    topic: "OWASP",
    pattern: /\bowasp\b|\bweb application security\b|\bsql injection\b|\bxss\b/i,
    questions: [
      {
        prompt: "How would you prevent SQL injection, cross-site scripting, and insecure authentication in a web application?",
        answer: "I would use parameterized queries to keep input separate from SQL, and context-appropriate output encoding to prevent untrusted values from being interpreted as code. I would use an established authentication library and protect sessions with secure cookie settings."
      },
      {
        prompt: "Describe how you would test for and remediate broken access control.",
        answer: "I would write authorization tests that confirm users can access only records and actions their role permits. I would enforce the authorization check on the server for every protected request and add regression tests for any gap."
      },
      {
        prompt: "How would you secure API inputs and authorization checks in a backend service?",
        answer: "I would validate request bodies against a schema, enforce authentication and per-resource authorization on the server, and limit which fields callers can change. I would test allowed requests alongside invalid and unauthorized cases."
      }
    ]
  },
  {
    topic: "Cryptography",
    pattern: /\bcryptograph(?:y|ic)\b|\bencryption\b|\btls\b|\bssl\b|\bpkI\b/i,
    questions: [
      {
        prompt: "How would you protect sensitive data in transit and at rest?",
        answer: "I would protect traffic with TLS and use managed encryption for stored data. I would control and audit access to keys in a key management service and include backups in the same protection plan."
      },
      {
        prompt: "Explain the difference between encryption, hashing, and digital signatures.",
        answer: "Encryption protects confidentiality and is reversible with the right key. Hashing produces a digest and is used for integrity checks. A digital signature uses a private key to sign data and a public key to verify its origin and integrity."
      },
      {
        prompt: "How would you manage and rotate keys without exposing them to application logs?",
        answer: "I would use a managed key service with restricted access and audited operations. I would introduce the new key for new writes, retain the ability to read older data during migration, and record key IDs and rotation events in logs."
      }
    ]
  },
  {
    topic: "Malware Analysis",
    pattern: /\bmalware\b|\breverse engineering\b|\bsandboxing\b|\bendpoint security\b/i,
    questions: [
      {
        prompt: "How would you safely perform an initial analysis of an unknown executable?",
        answer: "I would avoid running the file on a work machine, preserve a copy according to incident procedures, and record its hash, source, and metadata. I would consult trusted analysis records and escalate further examination to an approved isolated environment."
      },
      {
        prompt: "Which indicators would you extract from a suspected malicious file?",
        answer: "I would capture the file hash, size, metadata, and signature details using approved tools. I would corroborate any related file paths or network destinations with endpoint logs before sharing them as indicators."
      },
      {
        prompt: "How would you contain an endpoint while preserving useful forensic evidence?",
        answer: "I would coordinate isolation through the approved endpoint controls and record the time and actions taken. I would preserve relevant logs and evidence before reimaging and follow the incident team’s collection procedures."
      }
    ]
  },
  {
    topic: "Troubleshooting",
    pattern: /\btroubleshooting\b/i,
    questions: [
      {
        prompt: "A user reports an issue that you cannot reproduce immediately. How would you gather evidence and work toward a fix?",
        answer: "I would ask for timestamps, screenshots or error text, steps taken, and the affected environment. Then I would compare logs with a working case, test one hypothesis at a time, and confirm the fix with the user."
      }
    ]
  },
  {
    topic: "Machine learning",
    pattern: /\bmachine learning\b|\bml\b/i,
    questions: [
      {
        prompt: "How would you check whether a machine-learning model is overfitting, and what would you try next?",
        answer: "If training performance improves while validation performance gets worse, I would check for overfitting and rule out a bad split or data leakage. I would try a simpler model, regularization, or early stopping and reserve the test set for the final evaluation."
      }
    ]
  },
  {
    topic: "Data analysis",
    pattern: /\bdata analys(?:is|t)\b|\bdata analytics\b/i,
    questions: [
      {
        prompt: "How would you check a new dataset for quality issues before using it to answer a business question?",
        answer: "I would check the schema, missing values, duplicates, valid ranges, and whether the dataset covers the population and time period in the business question. I would record cleaning decisions and reconcile key totals with a trusted source."
      }
    ]
  },
  {
    topic: "Data annotation",
    pattern: /\bdata (?:annotation|annotator|labeling|labelling)\b/i,
    questions: [
      {
        prompt: "How would you keep labels consistent across a team of data annotators?",
        answer: "I would agree on examples and edge cases in a shared labeling guide. I would ask two people to label a sample independently, review disagreements together, and update the guide before using it on the full dataset."
      }
    ]
  },
  {
    topic: "TensorFlow",
    pattern: /\btensorflow\b/i,
    questions: [
      {
        prompt: "How would you determine whether a TensorFlow model is learning effectively during training?",
        answer: "I would compare training and validation loss and metrics across epochs using the training history or TensorBoard. If validation performance stalls while training improves, I would check the data split and consider regularization or early stopping."
      }
    ]
  },
  {
    topic: "PyTorch",
    pattern: /\bpytorch\b/i,
    questions: [
      {
        prompt: "What is the purpose of a training loop in PyTorch, and which steps does it usually contain?",
        answer: "For each batch, I would clear old gradients, run a forward pass, compute the loss, backpropagate, and update parameters with the optimizer. I would evaluate on held-out data in evaluation mode with gradients disabled."
      }
    ]
  },
  {
    topic: "Excel",
    pattern: /\bexcel\b/i,
    questions: [
      {
        prompt: "How would you use Excel to summarize a large table and check the results for errors?",
        answer: "I would format the data as a table, check data types and blanks, and use a PivotTable to group and summarize it. I would reconcile the totals with the source and spot-check a few groups using a separate calculation."
      }
    ]
  },
  {
    topic: "Power BI",
    pattern: /\bpower\s*bi\b/i,
    questions: [
      {
        prompt: "How would you prepare data and create a useful dashboard in Power BI for a non-technical audience?",
        answer: "I would clean and type the source data in Power Query, model the relationships, and create measures for the main metrics. I would use clear visuals and useful filters, then validate the numbers against the source with the intended audience."
      }
    ]
  },
  {
    topic: "Tableau",
    pattern: /\btableau\b/i,
    questions: [
      {
        prompt: "How would you choose a Tableau chart that clearly communicates a trend without misleading the viewer?",
        answer: "I would use a line chart for change over time, with clear units and a consistent time scale. I would label gaps or changes in the data and choose an axis range that represents the size of the trend clearly."
      }
    ]
  },
  {
    topic: "Agile",
    pattern: /\bagile\b/i,
    questions: [
      {
        prompt: "How do you handle a change in requirements during a sprint while keeping the team aligned?",
        answer: "I would clarify the change with the product owner and ask the team to assess its effect on the sprint goal. If it is urgent, we would agree on what can be swapped out and update the sprint backlog and stakeholders."
      }
    ]
  },
];

const aptitudeQuestions = [
  {
    prompt: "A product priced at ₹800 is offered at a 15% discount. What is the sale price?",
    answer: "15% of ₹800 is ₹120, so the sale price is ₹680."
  },
  {
    prompt: "A team has 32 people. The ratio of developers to testers is 3:5. How many are developers?",
    answer: "There are 8 equal parts, so each part is 4 people. Developers: 3 × 4 = 12."
  },
  {
    prompt: "Find the next number: 2, 6, 12, 20, 30, __.",
    answer: "42. The differences are 4, 6, 8, 10, so the next difference is 12."
  },
  {
    prompt: "A train travels 120 km in 2 hours. At the same speed, how long will it take to travel 300 km?",
    answer: "The speed is 60 km/h, so 300 km will take 5 hours."
  },
  {
    prompt: "If the ratio of two numbers is 4:7 and their sum is 66, what are the numbers?",
    answer: "There are 11 equal parts. The numbers are 4 × 6 = 24 and 7 × 6 = 42."
  },
  {
    prompt: "What is 18% of 250?",
    answer: "18 × 250 ÷ 100 = 45."
  },
  {
    prompt: "A work is completed by 12 people in 8 days. How many days would 16 people take?",
    answer: "Total work is 12 × 8 = 96 person-days. 96 ÷ 16 = 6 days."
  },
  {
    prompt: "Find the next number: 3, 7, 15, 31, __.",
    answer: "63. Each number is twice the previous number plus 1."
  },
  {
    prompt: "A 25-minute test has 20 questions. How many minutes are available per question?",
    answer: "25 ÷ 20 = 1.25 minutes, or 1 minute 15 seconds per question."
  },
  {
    prompt: "If a shopkeeper buys an item for ₹450 and sells it for ₹540, what is the profit percentage?",
    answer: "Profit is ₹90. The profit percentage is 90 ÷ 450 × 100 = 20%."
  },
  {
    prompt: "A clock shows 3:30. What is the smaller angle between the hour and minute hands?",
    answer: "At 3:30, the hour hand is 105 degrees and the minute hand is 180 degrees, so the angle is 75 degrees."
  }
];

function createSeededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed(items, seed) {
  const shuffled = [...items];
  const random = createSeededRandom(seed);
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function hashPracticeInput(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const responsibilityQuestions = [
  {
    pattern: /\b(?:test\w*|quality assurance|validat\w*)\b/i,
    prompt: "How would you verify that this work meets the requirements?",
    answer: "I would turn the requirements into acceptance checks with the person who owns the work. I would cover the usual case, boundary cases, and expected failures, then record the results and rerun the relevant checks after fixing any issue."
  },
  {
    pattern: /\b(?:support\w*|troubleshoot\w*|triag\w*|resolv\w*|monitor\w*)\b/i,
    prompt: "What would you do first if a problem came up while handling this responsibility?",
    answer: "I would confirm who is affected and how urgent the issue is, collect timestamps and examples, and compare an affected case with one that works. I would share an update, escalate with the evidence if needed, and confirm recovery before closing the issue."
  },
  {
    pattern: /\b(?:analy[sz]\w*|report\w*|dashboard\w*|annotat\w*|label\w*)\b/i,
    prompt: "How would you check the quality of the inputs and results for this responsibility?",
    answer: "I would agree on the definitions and quality rules with the person who will use the results. I would check representative records for missing or inconsistent values, spot-check outputs against the source or labeling guide, and document any assumptions that affect the result."
  },
  {
    pattern: /\b(?:deploy\w*|releas\w*|operat\w*)\b/i,
    prompt: "How would you carry out this responsibility while minimizing disruption?",
    answer: "I would confirm dependencies and success criteria, test the change in a staging environment, and agree on a rollback plan and who owns it. After rollout I would check health and user-facing behavior against the baseline."
  },
  {
    pattern: /\b(?:build\w*|design\w*|develop\w*|implement\w*|maintain\w*|integrat\w*)\b/i,
    prompt: "How would you turn this responsibility into a deliverable you could review with the team?",
    answer: "I would confirm the expected inputs, outputs, and edge cases with the team. I would deliver a small working version first, ask for feedback on the main design choice, and verify the agreed scenarios before handing it over."
  }
];

const generalResponsibilityQuestion = {
  prompt: "How would you plan this work and show that you completed it successfully?",
  answer: "I would agree with the person requesting the work on the expected output, deadline, and how they will accept it. I would identify dependencies, share an early draft to confirm direction, and review the finished work against the agreed criteria."
};

const behavioralQuestions = [
  {
    prompt: "Describe a time you worked with a group to solve a difficult problem. What was your contribution?",
    answer: "In a class project, my group had working features that failed when we put them together. I brought the team together to agree on the data format and wrote a small integration check. We used that check to verify each change and finished with a working demo."
  },
  {
    prompt: "Tell me about a mistake or setback you handled. What did you learn and change?",
    answer: "I underestimated how long it would take to prepare the data for a project. I told the team early, split the work into smaller tasks, and checked a sample before processing everything. On the next project, I included time for data quality checks in my estimate."
  },
  {
    prompt: "How would you prioritize competing deadlines in a new role?",
    answer: "I would compare the impact of each task, its deadline, and whether someone else is waiting on it. If the priorities conflict, I would agree on the order with my lead and tell the affected people what they can expect and when."
  },
  {
    prompt: "Give an example of how you handled feedback that challenged your approach.",
    answer: "A teammate pointed out that my project report assumed readers already knew the dataset. I asked which parts were unclear, added a short explanation and a worked example, and asked another teammate to review it. They could follow the conclusion without extra explanation."
  },
  {
    prompt: "What is one skill you are currently improving, and what are you doing to improve it?",
    answer: "I am improving how I explain technical decisions. After each project milestone, I write a short note on the decision, the trade-offs, and the result, then ask a teammate to point out anything they could not follow."
  }
];

export function createInterviewPractice(opportunity, description, seed = 0) {
  const responsibilities = [...new Set(
    description
      .split(/(?<=[.!?;])\s+|\n+|[•▪]/)
      .map((line) => line.replace(/^\s*(?:[-*]+|\d+[.)])?\s*/, "").trim())
      .filter((line) => line.length >= 12 &&
        /\b(?:responsible for|develop\w*|build\w*|design\w*|implement\w*|maintain\w*|analy[sz]\w*|support\w*|test\w*|deploy\w*|collaborat\w*|deliver\w*|manag\w*|creat\w*|monitor\w*|annotat\w*|label\w*|troubleshoot\w*|document\w*|work with)\b/i.test(line))
      .map((line) => line.length > 280 ? `${line.slice(0, 277).trimEnd()}…` : line)
  )];
  const topics = technicalTopics
    .map((entry) => ({ ...entry, position: description.search(entry.pattern) }))
    .filter((entry) => entry.position !== -1)
    .sort((first, second) => first.position - second.position)
    .slice(0, 10);
  const practiceSeed = seed ^ hashPracticeInput(`${opportunity.id}|${description}`);
  const random = createSeededRandom(practiceSeed);

  const technical = topics.map(({ topic, questions }) => ({
    topic,
    ...questions[Math.floor(random() * questions.length)]
  }));
  for (const excerpt of shuffleWithSeed(responsibilities, practiceSeed).slice(0, 3)) {
    const question = responsibilityQuestions.find((item) => item.pattern.test(excerpt)) ??
      generalResponsibilityQuestion;
    technical.push({ topic: "Role responsibility", excerpt, prompt: question.prompt, answer: question.answer });
  }

  const focus = topics[0]?.topic;
  const hr = [
    {
      prompt: `What interests you about the ${opportunity.role} role at ${opportunity.companyName}?`,
      answer: focus
        ? `The posting’s focus on ${focus} caught my attention. In [course or project], I used ${focus} to [describe your contribution and its result]. I would like to apply that experience here while learning [related skill you want to develop].`
        : "The opportunity to [name a responsibility from the posting] interests me. In [course or project], I [describe a related contribution and its result]. This role would let me build on that experience and develop [specific skill]."
    },
    ...shuffleWithSeed(behavioralQuestions, practiceSeed).slice(0, 2)
  ];
  if (responsibilities.length > 0) {
    hr.push({
      excerpt: responsibilities[0],
      prompt: "Which experience best prepares you for this responsibility?",
      answer: "In [course, internship, or project], I was responsible for [related task]. I took [specific action], and the result was [observable outcome]. That experience taught me [relevant lesson], which I would apply to this work."
    });
  }

  return {
    role: opportunity.role,
    company: opportunity.companyName,
    technical,
    aptitude: shuffleWithSeed(aptitudeQuestions, practiceSeed).slice(0, 3),
    hr
  };
}
