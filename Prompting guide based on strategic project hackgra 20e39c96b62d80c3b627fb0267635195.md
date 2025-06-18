# Prompting guide based on strategic project hackgraph build

# Claude Code Prompting Guide: Best Practices from Real-World Development

> Note: This guide was derived from analyzing 49 git commits and multiple bug fixes in a complex strategic client analysis pipeline. It contains battle-tested patterns for effective collaboration with Claude Code.
> 

## Table of Contents

1. [Quick Reference: Best Practices Summary](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
2. [Introduction](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
3. [Key Principles](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
4. [Do's and Don'ts](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
5. [Common Pitfalls and Solutions](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
6. [Telemetry: The Backbone of Complex Systems](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
7. [Effective Prompting Patterns](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
8. [Debugging Strategies](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
9. [Examples from Real Commits](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
10. [Architecture-Specific Guidelines](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
11. [Testing and Verification](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
12. [Performance and Monitoring](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
13. [Common Architectural Patterns](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
14. [Conclusion](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)
15. [Appendix: Git Commit History](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md)

## Quick Reference: Best Practices Summary

### 🎯 Five Essential Rules for Success

1. **Start with Context**
    - Current setup and versions
    - Existing patterns in codebase
    - Specific constraints
2. **Be Specific About Errors**
    - Full error messages
    - When they occur
    - What you've tried
3. **Request Incremental Development**
    - Test each component
    - Verify before proceeding
    - Build on working foundation
4. **Provide Examples**
    - Show working code patterns
    - Include test data formats
    - Reference similar implementations
5. **Specify Output Requirements**
    - Exact format needed
    - Integration points
    - Performance constraints

### ⚡ Quick Do's and Don'ts

**DO:** Specify exact types → `"location column is GEOMETRY type"`

**DON'T:** Be vague → `"handle the location data"`

**DO:** Include error messages → `"Getting: Cannot convert BLOB to geometry"`

**DON'T:** Generalize → `"geometry isn't working"`

**DO:** Mention specific syntax → `"Use DuckDB's ST_GeomFromWKB"`

**DON'T:** Assume → `"make spatial queries work"`

**DO:** Include telemetry from the start → `"Add metrics for every major operation"`

**DON'T:** Add observability later → `"we'll add logging if needed"`

---

## Introduction

This guide is derived from analyzing numerous bug fixes and iterations in a complex data pipeline project. It provides practical advice for working effectively with Claude Code to minimize errors and accelerate development.

A critical lesson from the 49 commits analyzed: **comprehensive telemetry and observability are not optional**. Many of the most challenging bugs were only discoverable through metrics, structured logs, and real-time dashboards. This guide emphasizes building observability into your system from day one.

## Key Principles

```mermaid
graph TD
    A[Clear Requirements] --> B[Specific Context]
    B --> C[Incremental Development]
    C --> D[Explicit Testing]
    D --> E[Iterative Refinement]

    F[Vague Instructions] --> G[Assumptions]
    G --> H[Hidden Bugs]
    H --> I[Rework Required]

    style A fill:#4CAF50,stroke:#2E7D32,color:#fff
    style B fill:#4CAF50,stroke:#2E7D32,color:#fff
    style C fill:#4CAF50,stroke:#2E7D32,color:#fff
    style D fill:#4CAF50,stroke:#2E7D32,color:#fff
    style E fill:#4CAF50,stroke:#2E7D32,color:#fff

    style F fill:#F44336,stroke:#C62828,color:#fff
    style G fill:#F44336,stroke:#C62828,color:#fff
    style H fill:#F44336,stroke:#C62828,color:#fff
    style I fill:#F44336,stroke:#C62828,color:#fff

```

### 1. **Be Explicit About Data Types and Formats**

Many bugs arose from assumptions about data types, especially with databases and JSON.

### 2. **Provide Complete Context**

Include relevant file structures, dependencies, and existing patterns in your codebase.

### 3. **Test Incrementally**

Don't wait until the end to test - verify each component works before moving on.

### 4. **Instrument Everything**

Build metrics and logging into every component from the start. The 49 commits show that telemetry was crucial for discovering issues like 185k token prompts, transaction conflicts, and invalid SQL generation.

### 5. Why Telemetry Matters

In this project, telemetry isn't an afterthought—it's fundamental to understanding and debugging a complex multi-agent pipeline. With 49 commits worth of bug fixes, many issues were only discoverable through comprehensive metrics and logging.

### Key Telemetry Principles

```mermaid
graph LR
    A[Principle 1<br/>Instrument Everything] --> B[Every stage, operation,<br/>and decision point]
    C[Principle 2<br/>Structure Over Chaos] --> D[JSON logs with<br/>consistent schema]
    E[Principle 3<br/>Metrics Tell Stories] --> F[Track flows,<br/>not just counts]
    G[Principle 4<br/>Real-time Visibility] --> H[1-second refresh<br/>dashboards]

    style A fill:#4CAF50,stroke:#2E7D32,color:#fff
    style C fill:#2196F3,stroke:#1565C0,color:#fff
    style E fill:#FF9800,stroke:#E65100,color:#fff
    style G fill:#9C27B0,stroke:#6A1B9A,color:#fff

```

### Real Examples from This Project

1. **Tracking SQL Generation Issues**
    - Metric: `_sql_queries_generated_total`
    - Discovered: 26 queries using non-existent ST_ClusterDBSCAN
    - Fix: Updated prompts to list unsupported functions
2. **Monitoring Token Usage**
    - Metric: `_prompt_tokens_total`
    - Discovered: Artifact analyzer using 185k tokens per query
    - Fix: Added intelligent truncation and summarization
3. **Identifying Transaction Conflicts**
    - Logs: JSON structured with transaction IDs
    - Discovered: Parallel SQL execution causing locks
    - Fix: Implemented serial execution queue

### Setting Up Telemetry First

When building complex systems:

1. **Start with Metrics**: Define what success looks like
2. **Instrument Early**: Add telemetry in v1, not v10
3. **Dashboard First**: Build visualizations before features
4. **Alert on Anomalies**: Set up thresholds and notifications
5. **Review Regularly**: Metrics reveal patterns over time

### Complete Telemetry Stack Used in This Project

```yaml
# docker-compose.yml snippet
services:
  prometheus:
    image: prom/prometheus:latest
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--storage.tsdb.retention.time=15d'

  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=strategic123
      - GF_INSTALL_PLUGINS=grafana-piechart-panel

  loki:
    image: grafana/loki:latest
    command: -config.file=/etc/loki/local-config.yaml

  promtail:
    image: grafana/promtail:latest
    command: -config.file=/etc/promtail/config.yml

```

### Key Metrics That Caught Real Issues

```python
# These metrics revealed actual problems in the 49 commits:

# 1. Token usage explosion (commit e75412f)
prompt_tokens_total = Counter('battlefield_prompt_tokens_total',
                             'Total prompt tokens used',
                             ['agent', 'model'])

# 2. SQL generation errors (commit feef22f)
sql_errors_total = Counter('battlefield_sql_errors_total',
                          'SQL generation/execution errors',
                          ['error_type', 'table'])

# 3. Transaction conflicts (commit d32164c)
transaction_errors_total = Counter('battlefield_transaction_errors_total',
                                 'Database transaction errors')

# 4. Data quality issues (commit 1f8e65f)
rows_skipped_total = Counter('battlefield_rows_skipped_total',
                           'Rows skipped during ETL',
                           ['table', 'reason'])

```

## Do's and Don'ts

### ✅ DO's

### 1. **DO: Specify Exact Column Names and Types**

```markdown
GOOD: "The table has a 'location' column of type GEOMETRY, not 'point' or 'coordinates'"
BAD: "Handle the location data"

```

### 2. **DO: Provide Error Messages and Stack Traces**

```markdown
GOOD: "Getting error: 'Cannot convert BLOB to geometry'. The column type is GEOMETRY but contains WKB data."
BAD: "The geometry isn't working"

```

### 3. **DO: Mention Database-Specific Syntax**

```markdown
GOOD: "Use DuckDB syntax with ST_GeomFromWKB for geometry, not PostGIS functions"
BAD: "Make it work with spatial data"

```

### 4. **DO: Specify Transaction Requirements**

```markdown
GOOD: "Each operation needs its own transaction - don't reuse connections across operations"
BAD: "Fix the database errors"

```

### 5. **DO: Be Clear About Import Patterns**

```markdown
GOOD: "Import from the parent directory using sys.path.append(str(Path(__file__).parent.parent))"
BAD: "Fix the imports"

```

### 6. **DO: Request Telemetry Integration**

```markdown
GOOD: "Add Prometheus metrics for SQL query duration and error rates using Counter and Histogram"
BAD: "Add some monitoring"

```

### ❌ DON'Ts

### 1. **DON'T: Use Placeholder Syntax in Production Code**

```markdown
BAD: "Generate SQL with <table_name> and <column> placeholders"
RESULT: Non-functional SQL queries that need fixing later

```

### 2. **DON'T: Assume Default Behaviors**

```markdown
BAD: "Handle the date comparisons"
RESULT: Uses CURRENT_DATE which doesn't exist in all databases

```

### 3. **DON'T: Mix Naming Conventions**

```markdown
BAD: "Create a summary table"
RESULT: Naming conflicts between summary, summaries, table_summary, etc.

```

### 4. **DON'T: Ignore Existing Patterns**

```markdown
BAD: "Add metrics tracking"
RESULT: Creates new metrics system instead of using existing telemetry

```

### 5. **DON'T: Skip Observability**

```markdown
BAD: "Just make it work, we'll add logging later"
RESULT: Blind to performance issues, errors, and system behavior

```

## Common Pitfalls and Solutions

### 1. **Database Type Mismatches**

```mermaid
graph LR
    A[Problem: Type Errors] --> B{Root Cause}
    B -->|Assumption| C[Wrong Type Used]
    B -->|Missing Info| D[Generic Type Used]

    E[Solution] --> F[Check Schema First]
    F --> G[Use Exact Types]
    G --> H[Test with Real Data]

    style A fill:#FF9800,stroke:#E65100,color:#fff
    style E fill:#4CAF50,stroke:#2E7D32,color:#fff

```

**Example Pattern:**

```python
# BAD - Assumes string type
location = row['location']

# GOOD - Handles specific type
if isinstance(row['location'], bytes):
    location = ST_GeomFromWKB(row['location'])
else:
    location = row['location']

```

### 2. **Transaction Management**

**Problem Commits:**

- "Fix transaction errors in SQL executor"
- "Fix geometry handling and transaction errors"

**Solution Pattern:**

```python
# BAD - Reuses connection
conn = db.get_connection()
for query in queries:
    conn.execute(query)  # Transaction conflicts!

# GOOD - Fresh transaction each time
for query in queries:
    with db.transaction() as conn:
        conn.execute(query)

```

### 3. **JSON Parsing Errors**

**Problem Commits:**

- "Fix JSON parsing errors in follow-up question generation"
- "Fix JSON parsing error in get_compact_summary_for_llm"

**Best Practice:**

```python
# Always validate JSON structure before parsing
# Always handle both string and object inputs
# Always use try/except for JSON operations

```

## 📊 Telemetry: The Backbone of Complex Systems

### Why Telemetry Matters

In this project, telemetry isn't an afterthought—it's fundamental to understanding and debugging a complex multi-agent pipeline. With 49 commits worth of bug fixes, many issues were only discoverable through comprehensive metrics and logging.

### Telemetry Architecture Overview

```mermaid
graph TB
    subgraph "Application Layer"
        A[Python Pipeline] -->|prometheus_client| B[Metrics Server :8001]
        A -->|Structured JSON| C[Log Files]
        A -->|OpenTelemetry| D[Traces/Spans]
    end

    subgraph "Collection Layer"
        B -->|Scrape /metrics| E[Prometheus :9090]
        C -->|Tail logs| F[Promtail]
        F -->|Push| G[Loki :3100]
    end

    subgraph "Storage Layer"
        E -->|Time Series| H[(Prometheus DB)]
        G -->|Log Storage| I[(Loki Storage)]
    end

    subgraph "Visualization Layer"
        H -->|PromQL| J[Grafana :3000]
        I -->|LogQL| J
        J --> K[ETL Dashboard]
        J --> L[Analysis Dashboard]
        J --> M[Questions Dashboard]
    end

    style A fill:#4CAF50,stroke:#2E7D32,color:#fff
    style J fill:#FF9800,stroke:#E65100,color:#fff
    style E fill:#2196F3,stroke:#1565C0,color:#fff
    style G fill:#9C27B0,stroke:#6A1B9A,color:#fff

```

### Key Telemetry Principles

```mermaid
graph LR
    A[Principle 1<br/>Instrument Everything] --> B[Every stage, operation,<br/>and decision point]
    C[Principle 2<br/>Structure Over Chaos] --> D[JSON logs with<br/>consistent schema]
    E[Principle 3<br/>Metrics Tell Stories] --> F[Track flows,<br/>not just counts]
    G[Principle 4<br/>Real-time Visibility] --> H[1-second refresh<br/>dashboards]

    style A fill:#4CAF50,stroke:#2E7D32,color:#fff
    style C fill:#2196F3,stroke:#1565C0,color:#fff
    style E fill:#FF9800,stroke:#E65100,color:#fff
    style G fill:#9C27B0,stroke:#6A1B9A,color:#fff

```

### Telemetry Do's and Don'ts

### ✅ DO's

1. **DO: Use Prometheus Counters for Cumulative Metrics**
    
    ```python
    # GOOD - Counters for things that only go up
    rows_processed_total = Counter('pipeline_rows_processed_total', 'Total rows')
    rows_processed_total.inc(batch_size)
    
    ```
    
2. **DO: Reset Gauges at Pipeline Start**
    
    ```python
    # GOOD - Clean slate for each run
    def reset_metrics():
        current_stage.set(0)
        active_workers.set(0)
    
    ```
    
3. **DO: Structure Logs as JSON**
    
    ```python
    # GOOD - Machine-readable, queryable
    logger.info(json.dumps({
        "event": "sql_generated",
        "question_id": q_id,
        "duration_ms": duration,
        "table_count": len(tables)
    }))
    
    ```
    
4. **DO: Track Both Success and Failure**
    
    ```python
    # GOOD - Complete visibility
    try:
        result = execute_sql(query)
        sql_success_total.inc()
    except Exception as e:
        sql_errors_total.labels(error_type=type(e).__name__).inc()
    
    ```
    
5. **DO: Use Labels for Categorization**
    
    ```python
    # GOOD - Enables powerful queries
    llm_calls_total = Counter(
        'llm_calls_total',
        'LLM API calls',
        ['agent', 'model', 'status']
    )
    
    ```
    

### ❌ DON'Ts

1. **DON'T: Use Gauges for Cumulative Values**
    
    ```python
    # BAD - Gauges reset, losing history
    rows_processed = Gauge('rows_processed', 'Rows')
    rows_processed.set(total_rows)  # Wrong!
    
    ```
    
2. **DON'T: Log Sensitive Data**
    
    ```python
    # BAD - Security risk
    logger.info(f"Query with credentials: {connection_string}")
    
    ```
    
3. **DON'T: Create High-Cardinality Metrics**
    
    ```python
    # BAD - Explodes Prometheus storage
    query_duration.labels(full_sql_query=query).observe(duration)
    
    ```
    
4. **DON'T: Forget Error Context**
    
    ```python
    # BAD - Not actionable
    logger.error("Query failed")
    
    # GOOD - Provides context
    logger.error("Query failed", extra={
        "question_id": q_id,
        "error": str(e),
        "sql_preview": query[:200]
    })
    
    ```
    
5. **DON'T: Mix Metrics Types**
    
    ```python
    # BAD - Confusing semantics
    active_connections = Counter(...)  # Should be Gauge!
    
    ```
    

### Critical Telemetry Patterns

### Pattern 1: Pipeline Stage Tracking

```python
# Track where the pipeline is at all times
with track_pipeline_stage("question_generation"):
    # Automatically tracks duration, errors, active workers
    generate_questions()

```

### Pattern 2: Parallel Execution Monitoring

```python
# Monitor async operations
async def process_batch(items):
    active_workers.inc()
    try:
        results = await asyncio.gather(*tasks)
        success_rate.set(len([r for r in results if r]) / len(results))
    finally:
        active_workers.dec()

```

### Pattern 3: Error Categorization

```python
# Group errors for analysis
error_categories = {
    "DuckDBError": "database",
    "Timeout": "performance",
    "JSONDecodeError": "parsing"
}
error_type = error_categories.get(type(e).__name__, "unknown")
errors_total.labels(category=error_type).inc()

```

### Setting Up Telemetry First

When building complex systems:

1. **Start with Metrics**: Define what success looks like
2. **Instrument Early**: Add telemetry in v1, not v10
3. **Dashboard First**: Build visualizations before features
4. **Alert on Anomalies**: Set up thresholds and notifications
5. **Review Regularly**: Metrics reveal patterns over time

### Complete Telemetry Stack Used in This Project

```yaml
# docker-compose.yml snippet
services:
  prometheus:
    image: prom/prometheus:latest
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--storage.tsdb.retention.time=15d'

  grafana:
    image: grafana/grafana:latest
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=strategic123
      - GF_INSTALL_PLUGINS=grafana-piechart-panel

  loki:
    image: grafana/loki:latest
    command: -config.file=/etc/loki/local-config.yaml

  promtail:
    image: grafana/promtail:latest
    command: -config.file=/etc/promtail/config.yml

```

### Key Metrics That Caught Real Issues

```python
# These metrics revealed actual problems in the 49 commits:

# 1. Token usage explosion (commit e75412f)
prompt_tokens_total = Counter('battlefield_prompt_tokens_total',
                             'Total prompt tokens used',
                             ['agent', 'model'])

# 2. SQL generation errors (commit feef22f)
sql_errors_total = Counter('battlefield_sql_errors_total',
                          'SQL generation/execution errors',
                          ['error_type', 'table'])

# 3. Transaction conflicts (commit d32164c)
transaction_errors_total = Counter('battlefield_transaction_errors_total',
                                 'Database transaction errors')

# 4. Data quality issues (commit 1f8e65f)
rows_skipped_total = Counter('battlefield_rows_skipped_total',
                           'Rows skipped during ETL',
                           ['table', 'reason'])

```

## Effective Prompting Patterns

### 1. **The Context-First Pattern**

```mermaid
graph TD
    A[Current State] --> B[Specific Problem]
    B --> C[Desired Outcome]
    C --> D[Constraints]

    A1["Example: Using DuckDB 0.9.2"]
    B1["Example: Geometry queries failing"]
    C1["Example: Need ST_Within queries"]
    D1["Example: Must use WKB format"]

    A --> A1
    B --> B1
    C --> C1
    D --> D1

    style A fill:#2196F3,stroke:#1565C0,color:#fff
    style B fill:#2196F3,stroke:#1565C0,color:#fff
    style C fill:#2196F3,stroke:#1565C0,color:#fff
    style D fill:#2196F3,stroke:#1565C0,color:#fff

    style A1 fill:#E3F2FD,stroke:#1976D2,color:#000
    style B1 fill:#E3F2FD,stroke:#1976D2,color:#000
    style C1 fill:#E3F2FD,stroke:#1976D2,color:#000
    style D1 fill:#E3F2FD,stroke:#1976D2,color:#000

```

**Template:**

```markdown
Current: [Describe existing setup]
Problem: [Specific error or issue]
Goal: [Desired behavior]
Constraints: [Database version, dependencies, etc.]

```

### 2. **The Error-Driven Pattern**

```markdown
1. Here's the error I'm getting: [paste full error]
2. This happens when: [describe trigger]
3. The relevant code is: [paste code]
4. I've tried: [what you attempted]
5. The expected behavior is: [what should happen]

```

### 3. **The Integration Pattern**

```markdown
1. Existing pattern in codebase: [show example]
2. New feature needed: [describe feature]
3. Should follow pattern like: [reference file]
4. But with these differences: [list changes]

```

## Debugging Strategies

### 1. **Incremental Testing Approach**

```mermaid
graph TD
    A[Write Component] --> B[Test in Isolation]
    B --> C{Works?}
    C -->|Yes| D[Integrate]
    C -->|No| E[Debug with Print]
    E --> F[Fix Issue]
    F --> B
    D --> G[Test Integration]
    G --> H{Works?}
    H -->|Yes| I[Next Component]
    H -->|No| J[Check Dependencies]
    J --> F

    style A fill:#673AB7,stroke:#4527A0,color:#fff
    style B fill:#673AB7,stroke:#4527A0,color:#fff
    style D fill:#4CAF50,stroke:#2E7D32,color:#fff
    style E fill:#FF9800,stroke:#E65100,color:#fff
    style F fill:#FF9800,stroke:#E65100,color:#fff
    style G fill:#673AB7,stroke:#4527A0,color:#fff
    style I fill:#4CAF50,stroke:#2E7D32,color:#fff
    style J fill:#FF9800,stroke:#E65100,color:#fff

    style C fill:#FFF,stroke:#666
    style H fill:#FFF,stroke:#666

```

### 2. **Common Debug Points**

Based on commit history, always check:

1. **Data Types** - Especially geometry, JSON, and enums
2. **Database Connections** - Transaction scope and lifecycle
3. **Import Paths** - Relative vs absolute imports
4. **Naming Conflicts** - Table names, column names, variable names
5. **Async Behavior** - Proper await usage and event loops
6. **Metrics and Logs** - Check Prometheus metrics and Loki logs for anomalies
7. **Performance Bottlenecks** - Use telemetry to identify slow operations

## Examples from Real Commits

### Example 1: Geometry Handling Fix

**Original Problem:**

```python
# This caused: "Cannot convert BLOB to geometry"
location = row['location']

```

**Fix Applied:**

```python
# Check type and convert appropriately
if hasattr(row['location'], 'read'):  # It's a BLOB
    location = f"ST_GeomFromWKB({row['location']})"

```

**Lesson:** Always check data types explicitly, don't assume.

### Example 2: Transaction Scope

**Original Problem:**

```python
# Caused transaction conflicts
conn = db.get_connection()
for item in items:
    process_item(conn, item)

```

**Fix Applied:**

```python
# Each operation gets fresh transaction
for item in items:
    with db.transaction() as conn:
        process_item(conn, item)

```

**Lesson:** Be explicit about transaction boundaries.

### Example 3: Import Path Issues

**Original Problem:**

```python
# Failed with ImportError
from utils.db_manager import DBManager

```

**Fix Applied:**

```python
# Add parent to path first
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))
from utils.db_manager import DBManager

```

**Lesson:** Always establish correct Python path for imports.

## Architecture-Specific Guidelines

### Multi-Agent Systems

When working with multi-agent architectures:

```mermaid
graph LR
    A[Agent Design] --> B[Clear Responsibilities]
    B --> C[Async Architecture]
    C --> D[Configurable Parallelism]
    D --> E[Error Isolation]

    F[Common Mistakes] --> G[Shared State]
    G --> H[Lock Contention]
    H --> I[Transaction Conflicts]

    style A fill:#4CAF50,stroke:#2E7D32,color:#fff
    style F fill:#F44336,stroke:#C62828,color:#fff

```

**Best Practices:**

1. **Separate Concerns**: Each agent should have a single, clear responsibility
2. **Use Async Patterns**: Leverage asyncio for parallel LLM calls
3. **Configure Parallelism**: Make parallel execution limits configurable per agent
4. **Isolate Errors**: Each agent should handle its own errors gracefully

**Example Pattern:**

```python
# GOOD - Clear agent separation
class SingleTableSQLAgent:
    async def generate_sql(self, question, table):
        # Single responsibility: SQL for one table

class ArtifactAnalyzer:
    async def analyze_results(self, sql_result):
        # Single responsibility: Analyze query results

```

### Database Operations

### DuckDB Specific Patterns

```mermaid
graph TD
    A[DuckDB Operations] --> B[Spatial Extensions]
    A --> C[Transaction Management]
    A --> D[Type Handling]

    B --> E[ST_* Functions]
    C --> F[Separate Transactions]
    D --> G[GEOMETRY/BLOB Conversion]

    style A fill:#2196F3,stroke:#1565C0,color:#fff
    style E fill:#E3F2FD,stroke:#1976D2,color:#000
    style F fill:#E3F2FD,stroke:#1976D2,color:#000
    style G fill:#E3F2FD,stroke:#1976D2,color:#000

```

**Critical Points:**

1. **Spatial Data**: Always use ST_AsText() during SQL execution, not after
2. **Transactions**: Each operation needs its own transaction context
3. **Type Conversion**: Handle GEOMETRY as BLOB requires explicit conversion
4. **JSON Columns**: Use json_extract_string, not json_extract_str

### Prompt Engineering

### Size Management

```python
# Pattern for handling large prompts
def prepare_prompt_data(data, max_chars=50000):
    if len(data) > max_chars:
        # Summarize or truncate intelligently
        return summarize_data(data)
    return data

```

### Template Best Practices

```yaml
# GOOD - Clear structure with size limits
template:
  context: "{{ table_summary[:1000] }}"
  data_preview: "{{ data[:50] }}"  # First 50 rows
  instructions: |
    Analyze the data focusing on:
    1. Specific patterns
    2. Anomalies
    3. Relationships

```

## Testing and Verification

### Incremental Testing Strategy

```mermaid
graph TD
    A[Component Testing] --> B[Test in Isolation]
    B --> C[Verify Output]
    C --> D[Integration Test]
    D --> E[Full Pipeline Test]

    A1[Write test_component.py]
    B1[Run with sample data]
    C1[Check expected results]
    D1[Test with dependencies]
    E1[Run complete workflow]

    A --> A1
    B --> B1
    C --> C1
    D --> D1
    E --> E1

    style A fill:#673AB7,stroke:#4527A0,color:#fff
    style B fill:#673AB7,stroke:#4527A0,color:#fff
    style C fill:#673AB7,stroke:#4527A0,color:#fff
    style D fill:#673AB7,stroke:#4527A0,color:#fff
    style E fill:#4CAF50,stroke:#2E7D32,color:#fff

```

### Verification Scripts

Always create verification scripts:

```python
# test/verify_feature.py
def verify_implementation():
    # 1. Check preconditions
    assert database_exists()

    # 2. Test core functionality
    result = run_feature()
    assert result.success

    # 3. Verify side effects
    assert check_output_files()

    # 4. Check metrics/logs
    assert metrics_recorded()

```

## Performance and Monitoring

### Why Telemetry is Non-Negotiable

Based on the 49 commits analyzed, telemetry was crucial for discovering and fixing:

- **Performance Issues**: Token limit exceeded (185k tokens) discovered through metrics
- **Concurrency Bugs**: Transaction conflicts found via structured logs
- **Data Quality**: 47,913 rows processed, but how many skipped? Metrics revealed this
- **System Behavior**: SQL generation creating invalid functions - caught by error metrics

For a comprehensive understanding of telemetry architecture and best practices, see the [Telemetry section](Prompting%20guide%20based%20on%20strategic%20project%20hackgra%2020e39c96b62d80c3b627fb0267635195.md) which covers the complete observability stack used in this project.

### Metrics Integration

```mermaid
graph LR
    A[Pipeline Stage] --> B[Prometheus Metrics]
    B --> C[Grafana Dashboard]
    C --> D[Real-time Monitoring]

    E[Best Practices]
    E --> F[Reset at Start]
    E --> G[Use Counters]
    E --> H[Structured Logs]

    style A fill:#FF9800,stroke:#E65100,color:#fff
    style B fill:#FF9800,stroke:#E65100,color:#fff
    style C fill:#FF9800,stroke:#E65100,color:#fff
    style D fill:#4CAF50,stroke:#2E7D32,color:#fff

```

**Implementation Pattern:**

```python
# GOOD - Proper metrics handling
from prometheus_client import Counter

# Define metrics
rows_processed = Counter('pipeline_rows_processed_total',
                        'Total rows processed')

# Reset at pipeline start
def reset_metrics():
    rows_processed._value.set(0)

# Increment during processing
rows_processed.inc(batch_size)

```

### Monitoring Best Practices

1. **Structured Logging**: Use JSON format for Loki ingestion
2. **Metric Naming**: Follow Prometheus conventions (use _total suffix)
3. **Dashboard Design**: Separate dashboards by concern (ETL, Analysis, etc.)
4. **Error Tracking**: Include error counters and error rate panels

## Common Architectural Patterns

### Pipeline Architecture

```mermaid
graph TD
    A[Data Ingestion] --> B[Schema Building]
    B --> C[Data Loading]
    C --> D[Enum Discovery]
    D --> E[ETL Transform]
    E --> F[Table Summarization]
    F --> G[Question Loading]
    G --> H[Analysis Pipeline]

    I[Utilities]
    I --> J[DuckDBManager]
    I --> K[LLMClient]
    I --> L[TableSummarizer]

    style A fill:#2196F3,stroke:#1565C0,color:#fff
    style H fill:#4CAF50,stroke:#2E7D32,color:#fff
    style I fill:#FF9800,stroke:#E65100,color:#fff

```

### Error Recovery Patterns

```python
# Pattern 1: Transaction-safe operations
with db.transaction() as conn:
    try:
        result = execute_operation(conn)
        conn.commit()
    except Exception as e:
        conn.rollback()
        handle_error(e)

# Pattern 2: Retry with backoff
async def retry_operation(func, max_attempts=3):
    for attempt in range(max_attempts):
        try:
            return await func()
        except Exception as e:
            if attempt == max_attempts - 1:
                raise
            await asyncio.sleep(2 ** attempt)

```

## Conclusion

Effective prompting is about providing complete context, being specific about requirements, and testing incrementally. By following these patterns derived from real bug fixes, you can avoid common pitfalls and accelerate development with Claude Code.

Key takeaways:

1. **Be Explicit**: About types, database versions, and expected behavior
2. **Test Incrementally**: Verify each component before integration
3. **Use Existing Utilities**: Don't reinvent what's already implemented
4. **Monitor Everything**: Metrics and logs are essential for debugging
5. **Handle Errors Gracefully**: Especially in distributed/async systems

Remember: The more specific and contextual your prompt, the more accurate and useful the response will be.

---

## Appendix: Git Commit History

### Summary of Key Lessons from Commits

The commit history reveals several recurring patterns of issues and their solutions:

1. **Database Type Issues** (10+ commits): Geometry handling, JSON columns, ENUM types
2. **Transaction Management** (5+ commits): Proper isolation and error handling
3. **Prompt Size Management** (4+ commits): Token limits and data summarization
4. **SQL Generation Errors** (8+ commits): Function names, type mismatches, syntax
5. **Metrics and Monitoring** (7+ commits): Prometheus integration and dashboard design
6. **Architecture Evolution** (6+ commits): From hardcoded to dynamic, modular design

Each commit represents a real-world problem that was encountered and solved, making this guide a practical reference for working effectively with Claude Code on complex projects.

### Full Commit History

This guide was derived from analyzing the following 49 commits in the project:

```
fc9284a | 2025-06-10 | Implement report generation in .md format
    - Add comprehensive report generation phase to pipeline
    - Create ReportGenerator to orchestrate report creation from Q&A pairs
    - Implement HierarchicalSummarizer for large report handling
    - Add AppendixGenerator for source-specific summaries
    - Create report utilities for token counting and formatting
    - Add Jinja2 templates for report, summarizer, and appendix generation
    - Integrate report generation into main pipeline with configurable parameters
    - Add Prometheus metrics for report generation monitoring
    - Update Grafana dashboard with report generation panels
    - Add thinking tags to all prompts for improved reasoning
    - Support configurable hierarchical summarization thresholds
    - Preserve citation tags [c:XXX] throughout report generation
    - Generate markdown output in ./output/ directory

2745b5f | 2025-06-10 | Enhance Grafana dashboard refresh at pipeline start
    - Reset metrics and refresh dashboards at the start of run_analysis_pipeline
    - Improve refresh_grafana_dashboards to reload datasources and dashboards
    - Force refresh on all battlefield-specific dashboards
    - Add delays to ensure Prometheus picks up metric resets
    - Double refresh during initialization for reliability

7014832 | 2025-06-10 | Add debug flag for saving SQL prompts and fix follow-up query table names
    - Add --save-sql-prompts command line flag to save hydrated SQL prompts
    - Save prompts to temp/hydration/Q<id>_hydrated_SQLprompt.txt for debugging
    - Fix follow-up question table name generation (remove _incident suffixes)
    - Add table name validation and correction in follow-up question generator
    - Fix Grafana metrics to use _total suffix for all Counter metrics
    - Fix Total LLM API Calls metric to properly sum individual metrics

12d3853 | 2025-06-10 | Fix SQL generation errors and use today_date from database
    - Updated SQL generation prompts to prevent common errors:
      - Fixed ID column documentation (gid vs id per table)
      - Added type mismatch warnings (ST_Distance_Sphere returns DOUBLE)
      - Added JSON to INT casting guidance (use TRY_CAST)
      - Fixed date arithmetic syntax errors
    - Replaced CURRENT_TIMESTAMP/CURRENT_DATE with today_date:
      - Prompts now use '{{ today_date }}'::TIMESTAMP from today table
      - Added post-processing to catch accidental current date usage
      - Ensures consistent temporal analysis with data dates
    - Enhanced post-processing in SQL generators:
      - Auto-fix ST_Distance_Sphere timestamp comparisons
      - Convert ::INT casts to TRY_CAST for JSON fields
      - Fix table-specific ID column references
      - Replace invalid date arithmetic patterns
    - Added comprehensive test suite for SQL fix patterns

d32164c | 2025-06-10 | Fix geometry handling and transaction errors in SQL executor
    Major changes:
    1. Convert geometry columns to WKT during SQL execution instead of after
       - Detect GEOMETRY columns using temporary view and DESCRIBE
       - Build modified SELECT with ST_AsText() for geometry columns
       - Prevents BLOB conversion issues when creating pandas DataFrames
    2. Remove complex _convert_geometry_columns method
       - No longer needed since conversion happens at SQL level
       - Eliminates transaction abort errors from failed conversions
    3. Fix artifact analyzer prompt size issues
       - Pass table_metadata as list, not JSON string to Jinja2 template
       - Handle empty list when metadata omitted due to size
       - Prevents character-by-character iteration causing massive prompts
    4. Add intelligent JSON column handling
       - Detect JSON columns in pandas summaries
       - Replace full JSON values with metadata (keys, unique count)
       - Limit preview length to prevent prompt bloat
    5. Update SQL generation prompt with more error patterns
       - Add type mismatch warnings
       - Document correct column names per table (id vs gid)
       - Expand spatial function documentation
    These fixes resolve:
    - 'TransactionContext Error: Current transaction is aborted' errors
    - 'No function matches ST_AsText(BLOB)' errors
    - Artifact analyzer prompts exceeding 1M characters
    - JSON columns causing prompt size explosions

4942f74 | 2025-06-10 | Fix transaction errors in SQL executor (untested)
    Problem: Transaction errors occurred when _generate_pandas_summary
    was called within a transaction context. The method was getting a
    new connection instead of using the existing transaction connection,
    causing "TransactionContext Error: Current transaction is aborted"
    when geometry column processing failed.
    Solution: Pass the transaction connection to _generate_pandas_summary
    to ensure all operations occur within the same transaction context.
    Also includes minor fix in artifact_analyzer.py for undefined variable.
    Note: This fix has not been fully tested yet due to environment setup.

feef22f | 2025-06-10 | Major fixes for spatial SQL query errors
    Prompt improvements:
    - Added ARRAY_AGG requirement for ST_Collect function
    - Listed functions that DO NOT EXIST (ST_ClusterDBSCAN, ST_SnapToGrid, etc)
    - Added warning that ST_Distance_Sphere returns number, not for equality
    - Added table-specific ID column reference (gid vs id)
    - Added warnings against mixing spatial comparisons with dates
    Post-processing enhancements:
    - Remove explanatory text like "Okay" before SQL
    - Auto-fix ST_Collect to use ARRAY_AGG syntax
    - Replace non-existent functions with comments
    - Fix spatial=date comparisons to spatial<5000
    - Enhanced incomplete comparison detection
    - Better table alias handling
    These changes address the most common errors:
    1. ST_ClusterDBSCAN doesn't exist (26 errors)
    2. ST_Collect needs ARRAY_AGG (12 errors)
    3. Parser errors from extra text (10 errors)
    4. Spatial functions compared to dates (7 errors)
    5. Wrong id/gid column references (15 errors)

b2a8040 | 2025-06-10 | Fix geometry column conversion error in SQL executor
    - Handle BLOB type geometry columns that can't be converted with ST_AsText
    - Try GEOMETRY cast first, then without cast, then skip problematic columns
    - Register full dataframe instead of single column for better compatibility
    - Drop columns that can't be converted rather than failing entire summary
    - Better error messages to identify which columns are problematic
    Fixes error: "No function matches ST_AsText(BLOB)" for columns like es_point

e75412f | 2025-06-10 | Fix artifact analyzer token limit errors
    - Reduce data preview from 100 to 50 rows
    - Add max_colwidth=50 to prevent long text values
    - Truncate data preview if > 50k chars (~12.5k tokens)
    - Limit pandas summary to essential stats if > 30k chars
    - Limit table metadata if > 20k chars
    - Add final safety check to severely truncate if > 100k tokens
    - Update prompt to reflect "up to 50 rows" instead of "100 rows"
    This prevents the "maximum context length exceeded" errors that were
    occurring with large result sets like Q13 (185k tokens requested).

7c5ada1 | 2025-06-10 | Fix Grafana dashboard metrics and remove duplicates
    - Add _total suffix to all Counter metrics (Prometheus convention)
    - Fix battlefield_sql_queries_generated to show whole numbers, not fractions
    - Add instant=true to stat panel query for current total value
    - Remove duplicate dashboard versions (battlefield-analysis-fixed.json, battlefield-analysis-v2.json)
    - Keep only battlefield-analysis.json as the main dashboard
    The fractional values were likely due to missing _total suffix causing
    Prometheus to interpret the metric differently.

8369446 | 2025-06-10 | Add complete column metadata to artifact analyzer
    - Include ALL column definitions for each referenced table in the prompt
    - Add missing data_quality_notes field to table metadata
    - Update prompt template to display columns under each table
    - Provides full context about available columns when analyzing results
    This gives the LLM complete information about what each column means,
    improving its ability to interpret query results accurately.

78d239f | 2025-06-10 | Show all columns in follow-up question generation instead of filtering
    - Remove restrictive column filter that only showed 7 specific columns
    - Display all available columns for parent tables to give LLM full context
    - Change from 'key_columns' to 'columns' in prompt template
    - This allows follow-up questions to explore any column, not just predetermined ones
    The previous filter was too restrictive and could miss important columns
    like precedence, incident_desc, capabilities, etc. that might be crucial
    for deeper investigation.

071c76a | 2025-06-10 | Fix JSON parsing errors in follow-up question generation
    - Improve JSON extraction to handle various LLM response formats
    - Extract JSON array even when wrapped in explanatory text
    - Handle multiple code block formats (```json, ```, or plain text)
    - Update prompt to be more explicit about returning only JSON
    - Update column reference from 'location' to 'point' in key columns
    - Add test script to verify JSON parsing works correctly
    The fix properly extracts JSON arrays from responses that include
    preamble text or markdown formatting, addressing the parsing errors.

d652848 | 2025-06-10 | Rename 'location' column to 'point' in ETL process
    - Update ETL transformer to create 'point' column instead of 'location'
    - Use 'point_geometry' if 'point' column already exists
    - Update all v3 SQL generation prompts to use 'point' in examples
    - Maintain backward compatibility by preserving original lat/lon columns
    This change provides clearer naming - 'point' indicates it's a geometry type

a018d4c | 2025-06-09 | Fix SQL query persistence issue with geometry data (untested)
    - Add explicit transaction management with BEGIN/COMMIT/ROLLBACK
    - Fix "unhashable type: 'bytearray'" error by converting geometry columns to WKT
    - Add verification after UPDATE to ensure SQL query is persisted
    - Handle geometry data in pandas summary generation
    - Add test script to check persistence issues
    Note: This fix has not been tested yet due to database not being available

2cc3880 | 2025-06-09 | Improve SQL generation prompts and post-processing to fix common errors
    - Created v3 prompts with comprehensive error prevention guidance
    - Added specific fixes for ST_MakePoint -> ST_Point conversion
    - Enhanced location column type awareness (VARCHAR vs GEOMETRY)
    - Added table-specific column guides to prevent metadata column errors
    - Improved post-processing with case-insensitive regex replacements
    - Added fixes for incomplete comparison operators
    - Added DATE_SUB conversion and ST_MakeEnvelope SRID removal
    - Both single and multi-table SQL generators now use v3 prompts

10992d8 | 2025-06-09 | Implement multi-agent analysis pipeline for strategic client analysis
    Major features implemented:
    - Complete multi-agent architecture for SQL generation and analysis
    - Single and multi-table SQL generators with DuckDB spatial support
    - In-memory SQL execution queue to avoid lock contention
    - Artifact analyzer with citation [c:id] and investigation [d] tags
    - Follow-up question generator for recursive depth analysis
    - Analysis pipeline orchestrator with configurable depth control
    - Comprehensive Prometheus metrics and Grafana dashboard
    - Support for nemotron_253b model configuration
    Changes:
    - Added 4 new agents: single/multi SQL gen, artifact analyzer, followup gen
    - Created analysis pipeline module with orchestration logic
    - Integrated analysis as Stage 7 in main pipeline (--run-analysis default=true)
    - Added Jinja2 prompt templates for all agents
    - Extended questions table schema with analysis columns
    - Fixed depth handling: initial questions now use depth=1, parent=0
    - Added comprehensive test suite and verification scripts
    - Created detailed documentation guides
    Known issues:
    - Some parent constraint errors may still occur in edge cases
    - Analysis pipeline tested but may need tuning for large datasets
    - Follow-up generation breadth control needs real-world validation
    Most functionality is working correctly. Committing to preserve progress.

4ef3049 | 2025-06-08 | Fix question generation database schema issues
    - Fix NOT NULL constraint error by adding auto-incrementing sequence for questionID
    - Add 'zeroshot' to ENUM types (though changed to use 'llm_generated' instead)
    - Fix DuckDBManager close() method call to use correct close_connection()
    - Remove manual question ID counter tracking in QuestionLoader
    These changes allow the question generation pipeline to properly store generated questions.

480ba6f | 2025-06-08 | Remove all hardcoded table names from ETL transformer
    - Made date format detection generic by sampling data instead of hardcoding int_report
    - Made location column naming generic by checking if 'location' already exists
    - Made special column handling generic by checking column existence instead of table names
    - Made index creation generic by dynamically checking actual table columns
    - Removed all references to specific table names (e_sitrep, ecas, int_report, tac_int)
    - ETL pipeline now fully discovers everything from table structure and column names

382c21a | 2025-06-08 | Remove pandas summary from question generation prompts and fix ETL column preservation
    - Removed pandas_summary from both single and multi-table prompts in Jinja2 templates
    - Updated agents/question_gen.py to not fetch or pass pandas_summary
    - Updated test_prompt_generation.py to match agent behavior
    - Removed unused format_rich_summary functions from both files
    - Fixed ETL transformer to preserve lat/lng columns in _etldone tables
    - Removed column limits in test script - now shows ALL columns
    - Removed 3-table limit for multi-table generation - now includes ALL ETL tables
    - Ensured no hardcoding in ETL pipeline - everything discovered from table structure

79f6184 | 2025-06-08 | Add configurable LLM client system for airgapped deployment
    - Create LLMClient utility with configurable models and parallel execution
    - Support both online APIs (for testing) and local models (for airgapped deployment)
    - Model configs in /input/modelconfig/, agent configs in /temp/agentconfig/
    - Automatic thinking mode parsing to remove <think> tags from responses
    - Semaphore-controlled parallel execution with configurable limits per agent
    - Retry logic with temperature adjustment on failures
    - Add LLM parameters to main pipeline (--<agent>-model, --<agent>-parallel)
    - Create test script and example agent demonstrating usage patterns
    - Document async vs sync usage patterns in CLAUDE.md
    - Include comprehensive README_LLM.md with deployment instructions
    The system allows different agents to use different models with different
    parallelism settings, supporting both online testing and offline deployment.

6d1653e | 2025-06-08 | Update CLAUDE.md with comprehensive utility documentation
    - Document all 10 utilities in /utils/ with their purpose and usage
    - Include key classes, methods, and usage examples for each utility
    - Document system tables created by utilities
    - Add standard pipeline flow section
    - Emphasize reusing existing utilities instead of writing new code
    This ensures future Claude instances will know about and use the existing
    utilities rather than reimplementing similar functionality.

bf0fafb | 2025-06-08 | Make today table creation more resilient
    - Skip tables without datetime columns gracefully
    - Still create today table if at least one table has datetime data
    - Add fallback to use current date if no datetime found in any table
    - Change error logs to info/warning for expected cases
    - Ensure today table is always created for prompt consistency
    This ensures the today table always exists, either with the most recent
    date from the data or with the current date as a fallback.

8f24de3 | 2025-06-08 | Fix import error in test scripts
    - Change DatabaseManager to DuckDBManager to match actual class name
    - Update both test_today_table.py and test_table_summarizer.py

11f3637 | 2025-06-08 | Add enhanced logging for today table creation
    - Check specifically for 'datetime' column in ETL tables
    - Add detailed logging for each step of the process
    - Verify table creation after insert
    - Add test script to debug today table issues
    - Include error traceback for better debugging
    This helps diagnose why the today table might not be getting created
    and provides visibility into the datetime discovery process.

6adf5d5 | 2025-06-08 | Fix JSON parsing error in get_compact_summary_for_llm
    - Filter out NULL summaries in SQL query
    - Add defensive checks for None/empty summaries
    - Wrap JSON parsing in try/except to handle decode errors
    - Use .get() methods to safely access dictionary keys
    - Add validation for data types before processing
    This prevents "JSON object must be str, bytes or bytearray, not NoneType"
    errors when table_metadata contains rows without summaries.

366afac | 2025-06-08 | Fix table_metadata foreign key constraint error
    - Use ALTER TABLE to add missing columns instead of dropping table
    - Preserve foreign key relationships with column_metadata table
    - Check for existence of each row before insert/update
    - Add summary and created_at columns only if they don't exist
    This approach maintains referential integrity while adding the required
    columns for storing table summaries.

e7d31ac | 2025-06-08 | Fix table_metadata schema mismatch error
    - Check if table_metadata exists with correct schema before inserting
    - If table exists but lacks 'summary' column, drop and recreate
    - Ensures compatibility when table was created by other parts of the system
    - Prevents "column with name 'summary' does not exist" errors
    This handles cases where table_metadata might have been created elsewhere
    with a different schema.

2d78b3f | 2025-06-08 | Fix ENUM column handling in table summarizer
    - Detect ENUM columns before attempting numeric operations
    - Skip AVG/MEDIAN calculations for ENUM types
    - Mark ENUM columns explicitly in summary data
    - Display "ENUM" as type in compact summaries instead of full type string
    - Prevents "No function matches" errors when processing ENUM columns
    ENUM columns are now properly treated as categorical data with value counts
    rather than attempting invalid numeric aggregations.

e6660cc | 2025-06-08 | Add today table to store most recent date from ETL data
    - Extend TableSummarizer to find the most recent datetime across all ETL tables
    - Create 'today' table with single entry containing the max datetime found
    - Search all datetime/timestamp columns in *_etldone tables
    - Add get_today_date() method for easy retrieval in prompts
    - Update test script to verify today table functionality
    This allows prompts to reference the current context date based on actual data
    rather than system date, ensuring temporal consistency in analysis.

9e40dd1 | 2025-06-08 | Add table summarization before question loading
    - Create TableSummarizer utility to generate compact summaries of ETL tables
    - Include statistics for numeric columns (min/max/avg/median)
    - Show top 10 most common values for categorical/enum columns
    - Extract geographical extent from lat/lng columns
    - Store summaries in table_metadata table for LLM consumption
    - Add table summarization stage to pipeline between verification and question loading
    - Create test script to verify summarization functionality
    The summaries are designed to be compact and LLM-friendly, providing key insights
    about each table's structure and content distribution.

a6691a1 | 2025-06-08 | Enhance start_monitoring.sh with better diagnostics and help
    Improvements:
    - Add check for docker-compose.yml to ensure running from correct directory
    - Test Prometheus connectivity to host.docker.internal:8001
    - Wait for Grafana API to be ready before declaring success
    - Add comprehensive troubleshooting section
    - Include quick test steps to verify metrics work
    - Add note about Docker bridge IP alternative (172.17.0.1)
    - Better status tracking with SERVICES_OK flag
    The script now provides clearer feedback about:
    - Which services started successfully
    - Whether Prometheus can reach the metrics endpoint
    - How to troubleshoot common issues
    - Quick commands to test the setup
    This helps users quickly identify and fix metrics visibility issues.

45a9bf9 | 2025-06-08 | Fix metrics accessibility from Docker containers
    - Bind metrics server to 0.0.0.0 instead of localhost
    - Add extra_hosts configuration for host.docker.internal
    - This allows Prometheus in Docker to scrape pipeline metrics
    The metrics server now listens on all interfaces so Docker containers
    can reach it via host.docker.internal:8001.

65baec1 | 2025-06-08 | Improve start_monitoring.sh with clearer instructions and formatting
    - Add proper headers and formatting for better readability
    - Include Grafana login credentials (admin/admin)
    - List available dashboards by name
    - Clarify that pipeline metrics are only available when pipeline runs
    - Add next steps section to guide users
    - Clean up ports 8000/8001 to ensure no conflicts
    - Use bullet points for cleaner presentation
    The script now provides clear guidance on how to use the monitoring stack
    with the pipeline, making it easier for users to get started.

b24ddf2 | 2025-06-08 | Simplify metrics architecture to fix pipeline hanging issue
    Problem: Pipeline was hanging due to circular import issues with external metrics server
    Solution:
    - Remove complex external metrics server approach
    - Use direct prometheus_client library with local metrics
    - Pipeline now starts its own metrics server on port 8001
    - Wrap all metric updates in try/except to prevent failures
    - Update Prometheus to scrape from port 8001
    Changes:
    - Create telemetry/prometheus_metrics.py with direct Counter/Gauge definitions
    - Remove monitoring/metrics_server.py and telemetry/metrics_client.py
    - Update main_pipeline_quiet.py to use local metrics with error handling
    - Update prometheus.yml to scrape battlefield-pipeline on port 8001
    - Remove metrics server from start_monitoring.sh
    The pipeline now runs successfully with metrics exposed on :8001 when running.
    Metrics are properly implemented as Prometheus Counters that reset at pipeline start.

81c1220 | 2025-06-08 | Integrate metrics server into main monitoring script
    - Remove standalone start_metrics_server.sh
    - Add metrics server startup to start_monitoring.sh
    - Metrics server now starts automatically with monitoring stack
    - Properly stops any existing metrics server before starting new one
    - Shows PID for easy management
    The metrics server is now part of the unified monitoring stack:
    - Docker containers: Prometheus, Grafana, Loki, Promtail
    - Python metrics server: Exposes battlefield metrics on port 8000
    Prometheus is already configured to scrape from host.docker.internal:8000
    so metrics flow directly into the monitoring stack.
    Usage: ./start_monitoring.sh (starts everything including metrics server)

c333631 | 2025-06-08 | Refactor metrics to use persistent server with proper Counters
    Major changes:
    - Create standalone metrics_server.py that runs persistently on port 8000
    - Convert all metrics from Gauges to Counters (except pipeline_status and current_stage)
    - Implement proper counter reset at start of each pipeline run
    - Remove pipeline_runs metric from ETL dashboard as requested
    - Add start_metrics_server.sh convenience script
    Architecture improvements:
    - Metrics server runs independently of the pipeline
    - Pipeline connects to existing metrics server instead of starting its own
    - All counters reset to 0 at pipeline start for clean runs
    - Pipeline exits cleanly after completion while metrics remain available
    Dashboard updates:
    - Remove "Pipeline Runs" panel from ETL dashboard
    - Adjust panel layout to fill the gap (5 panels in top row)
    - Keep time series chart but remove pipeline runs series
    Usage:
    1. Start metrics server: ./start_metrics_server.sh
    2. Run pipeline: python main_pipeline_quiet.py
    3. View metrics: <http://localhost:8000/metrics>
    The metrics server persists between pipeline runs, allowing Grafana
    to continuously display metrics without interruption.

1f8e65f | 2025-06-08 | Update Grafana dashboards and add rows skipped metric
    - Add battlefield_rows_skipped_total metric to track ETL data quality
    - Update data_loader to return rows skipped during strict typing
    - Update ingestion_pipeline to aggregate and report skipped rows
    - Enhanced ETL Real-time dashboard with:
      - New "Rows Skipped" stat panel with color thresholds
      - ETL Processing Logs panel showing telemetry logs
      - Added rows skipped to Pipeline Progress chart
    - Create new "Battlefield Question Loading and Generation" dashboard:
      - Total Questions, Single Table, and Multi-Table metrics
      - Question loading logs panel with filtering
    - Delete old "Pipeline Logs and Metrics" dashboard (replaced by specific dashboards)
    The rows skipped metric helps monitor data quality issues during ETL processing,
    tracking rows dropped due to type violations or parsing errors.

49aa8e1 | 2025-06-08 | Implement question loading phase in strategic client pipeline
    - Add QuestionLoader module to load single-table and multi-table questions
    - Create questions table with ENUM types for question_type and source
    - Support flexible CSV column naming (question, question_text, etc.)
    - Add command-line arguments for question loading control:
      - --orig-singleq: Number of questions per single table (default: 10)
      - --orig-multiq: Number of multi-table questions (default: 10)
      - --no-randomize: Disable random question selection
    - Integrate question loading into main pipeline with telemetry
    - Add Prometheus metrics for question tracking
    - Include verification script for questions table
    Questions are stored with proper structure including questionID, target_tables
    as JSON, depth tracking, and parent relationships for future derived questions.

710c3ff | 2025-06-07 | Add Zone.Identifier files to gitignore

90a906d | 2025-06-07 | Add documentation guides folder
    - Include comprehensive setup and usage guides
    - Add Grafana dashboard setup instructions
    - Document ETL architecture and telemetry usage
    - Provide startup guide for complete system workflow

25c02dd | 2025-06-07 | Add automatic Grafana dashboard refresh and reset functionality
    - Implement refresh_grafana_dashboards() for automatic dashboard state reset
    - Add Grafana health check and datasource reload on pipeline startup
    - Reset all metrics to 0 and refresh dashboards automatically
    - Include requests library for Grafana API interactions
    - Enhance user experience with clean dashboard initialization per run

984c668 | 2025-06-07 | Implement comprehensive Loki log integration with real-time dashboard
    - Add structured JSON logging with CLI output capture for complete observability
    - Integrate Loki and Promtail services for log aggregation and storage
    - Create enhanced dashboard with separate CLI output and telemetry log views
    - Update monitoring stack with proper cleanup and volume management
    - Archive non-essential documentation and scripts to maintain clean structure
    - Enable real-time log viewing alongside metrics in unified dashboard

a61bcc8 | 2025-06-07 | Complete real-time ETL dashboard implementation
    - Created focused ETL dashboard with 1-second refresh rate
    - Large colorful stat panels for key metrics (Pipeline Runs, Tables Discovered, ETL Tables Created, ENUM Types Created, Total Rows Processed)
    - Real-time time series charts for pipeline progress visualization
    - Updated dashboard title to 'Strategic ETL Pipeline - Real-time'
    - Configured live data streaming with proper Prometheus integration
    - All telemetry metrics properly instrumented and reporting

23dc416 | 2025-06-07 | Increase ENUM type threshold from <100 to <=200 unique values
    Changes:
    - Updated condition to create ENUMs for columns with <=200 values
    - Previously: columns with <100 values became ENUMs
    - Now: columns with <=200 values become ENUMs
    Results:
    - Total ENUM types increased from 46 to 47
    - e_sitrep.unit_name now converted to ENUM (has exactly 100 values)
    - All other columns with 100-200 unique values will also become ENUMs
    This change provides better type safety and performance for more columns
    while still avoiding ENUMs for high-cardinality columns.

a330c39 | 2025-06-07 | Implement proper ENUM types for columns with <100 unique values
    Major changes:
    - Added ENUM type creation in ETL transformer for qualifying columns
    - Modified column processing to cast values to ENUM types
    - Updated metadata handling to reflect actual ENUM types
    - Successfully created 46 ENUM types across all tables
    Implementation details:
    - Columns with enum_type: auto and <100 unique values become ENUMs
    - ENUM types named as <table>_<column>_enum
    - Used TRY_CAST for safe conversion to ENUM types
    - Column metadata properly reflects ENUM type names
    Results:
    - e_sitrep: 6 ENUM columns (div_name, bde_name, precedence, etc.)
    - yuddhkram: 8 ENUM columns (bases, country, service, etc.)
    - All other tables have appropriate ENUM columns
    - unit_name in e_sitrep remains VARCHAR (100 values, not <100)
    The system now properly uses DuckDB's native ENUM types for
    better performance and data integrity.

c327f1f | 2025-06-07 | Refactor to simplified ETL architecture with _old and _etldone tables
    Major changes:
    - Replaced multiple views with simple two-stage table structure:
      - Raw data loads into <table>_old tables
      - ETL transformation creates <table>_etldone tables
    - Kept enum discovery but removed view generation
    - Created ETLTransformer class for data transformation
    - Updated schema builder to create _old tables
    - Modified data loader to target _old tables
    - Column metadata now reflects _etldone table structure
    Benefits:
    - Simpler architecture with just two table types
    - All transformations in one place (ETL stage)
    - Derived columns (datetime, location) in final tables
    - Enum validation still happens but without views
    - Original data preserved in _old tables
    The system now follows a clear pattern:
    1. CSV → <table>_old (raw ingestion)
    2. <table>_old → <table>_etldone (transformation with derived columns)

999d79a | 2025-06-07 | Implement modular ingestion pipeline with dynamic enum discovery
    Major changes:
    - Created modular ingestion pipeline with proper separation of concerns
    - Implemented thread-safe DuckDB connections with spatial extensions
    - Added dynamic table discovery from ./input/data directory
    - Created comprehensive metadata parsing with strong typing
    - Implemented automatic enum discovery from actual data values
    - Generated multi-layer view architecture (basic, enhanced, utility)
    - Removed all hardcoding of table names, column names, and enum values
    - Added data cleaning capabilities for dates, HTML content, and numeric values
    - Created derived columns (datetime, location) in views only
    - Updated all metadata YAML files to match old .md format specifications
    - Archived old SQL files with hardcoded implementations
    - Successfully loaded 47,913 rows across 6 tables
    The system now dynamically discovers:
    - Table names from CSV files
    - Metadata from YAML files
    - Enum values from actual data
    - View generation based on metadata
    All enum validation is done in views, not base tables, allowing for
    maximum flexibility and data-driven architecture.

501a9d8 | 2025-06-07 | Initial commit: Telemetry setup with OpenTelemetry, Prometheus, and Grafana

```