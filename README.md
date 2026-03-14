# Nginx Load Balancer — Benchmark Results

This project demonstrates using **Nginx as a reverse proxy and load balancer** in front of multiple Node.js (Express) app instances running in Docker.

## Setup

- **App**: Express.js server (`server.js`), containerized as `express-lb`
- **Load balancer**: Nginx round-robin across up to 3 app instances
- **Port**: `localhost:8000` → Nginx → app instances
- **Benchmark tool**: [`autocannon`](https://github.com/mcollina/autocannon) with 30 connections over 10 seconds

## Results Summary

| Scenario | Avg Req/Sec | Avg Latency | Total Requests |
|---|---|---|---|
| Single server (direct, no nginx) | 16,727 | 1.3 ms | 184k |
| Single server + nginx | 6,943 | 7.62 ms | 76k |
| 2 servers + nginx | 10,778 | 6.19 ms | 119k |
| 3 servers + nginx | 10,983 | 6.29 ms | 121k |

### Key Observations

- **Direct vs nginx (1 server)**: Adding nginx reduces throughput by ~58% (16,727 → 6,943 req/sec) due to the extra proxy hop and Docker network overhead.
- **1 → 2 servers**: ~55% throughput gain — the second instance meaningfully shares the load.
- **2 → 3 servers**: Only ~1.9% gain — nginx or shared CPU becomes the bottleneck, not the app instances.

---

## Detailed Benchmark Output

### 1. Single Server (direct, no nginx)

```
…/codes/nginx-lb ❯ autocannon -c30 -d10 http://localhost:4500
Running 10s test @ http://localhost:4500
30 connections


┌─────────┬──────┬──────┬───────┬──────┬────────┬─────────┬───────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%  │ Avg    │ Stdev   │ Max   │
├─────────┼──────┼──────┼───────┼──────┼────────┼─────────┼───────┤
│ Latency │ 1 ms │ 1 ms │ 3 ms  │ 4 ms │ 1.3 ms │ 0.79 ms │ 69 ms │
└─────────┴──────┴──────┴───────┴──────┴────────┴─────────┴───────┘
┌───────────┬────────┬────────┬─────────┬─────────┬───────────┬──────────┬────────┐
│ Stat      │ 1%     │ 2.5%   │ 50%     │ 97.5%   │ Avg       │ Stdev    │ Min    │
├───────────┼────────┼────────┼─────────┼─────────┼───────────┼──────────┼────────┤
│ Req/Sec   │ 12,215 │ 12,215 │ 17,151  │ 19,327  │ 16,727.64 │ 2,191.17 │ 12,209 │
├───────────┼────────┼────────┼─────────┼─────────┼───────────┼──────────┼────────┤
│ Bytes/Sec │ 3.3 MB │ 3.3 MB │ 4.63 MB │ 5.22 MB │ 4.52 MB   │ 592 kB   │ 3.3 MB │
└───────────┴────────┴────────┴─────────┴─────────┴───────────┴──────────┴────────┘

Req/Bytes counts sampled once per second.
# of samples: 11

184k requests in 11.02s, 49.7 MB read
```

### 2. Single Server + Nginx

```
…/codes/nginx-lb ❯ autocannon -c30 -d10 http://localhost:8000
Running 10s test @ http://localhost:8000
30 connections


┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │
├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤
│ Latency │ 3 ms │ 8 ms │ 17 ms │ 22 ms │ 7.62 ms │ 4.63 ms │ 45 ms │
└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘
┌───────────┬─────────┬─────────┬─────────┬─────────┬──────────┬────────┬─────────┐
│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg      │ Stdev  │ Min     │
├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤
│ Req/Sec   │ 5,043   │ 5,043   │ 6,943   │ 8,199   │ 6,943.28 │ 827.54 │ 5,043   │
├───────────┼─────────┼─────────┼─────────┼─────────┼──────────┼────────┼─────────┤
│ Bytes/Sec │ 1.36 MB │ 1.36 MB │ 1.87 MB │ 2.21 MB │ 1.87 MB  │ 223 kB │ 1.36 MB │
└───────────┴─────────┴─────────┴─────────┴─────────┴──────────┴────────┴─────────┘

Req/Bytes counts sampled once per second.
# of samples: 11

76k requests in 11.02s, 20.5 MB read
```

### 3. Two Servers + Nginx (Load Balanced)

```
…/codes/nginx-lb ❯ autocannon -c30 -d10 http://localhost:8000
Running 10s test @ http://localhost:8000
30 connections


┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │
├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤
│ Latency │ 2 ms │ 6 ms │ 12 ms │ 13 ms │ 6.19 ms │ 3.05 ms │ 34 ms │
└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘
┌───────────┬─────────┬─────────┬─────────┬─────────┬───────────┬──────────┬─────────┐
│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg       │ Stdev    │ Min     │
├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼──────────┼─────────┤
│ Req/Sec   │ 9,327   │ 9,327   │ 10,879  │ 12,783  │ 10,777.82 │ 1,202.35 │ 9,326   │
├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼──────────┼─────────┤
│ Bytes/Sec │ 2.51 MB │ 2.51 MB │ 2.93 MB │ 3.44 MB │ 2.9 MB    │ 324 kB   │ 2.51 MB │
└───────────┴─────────┴─────────┴─────────┴─────────┴───────────┴──────────┴─────────┘

Req/Bytes counts sampled once per second.
# of samples: 11

119k requests in 11.02s, 31.9 MB read
```

### 4. Three Servers + Nginx (Load Balanced)

```
…/codes/nginx-lb ❯ autocannon -c30 -d10 http://localhost:8000
Running 10s test @ http://localhost:8000
30 connections


┌─────────┬──────┬──────┬───────┬───────┬─────────┬─────────┬───────┐
│ Stat    │ 2.5% │ 50%  │ 97.5% │ 99%   │ Avg     │ Stdev   │ Max   │
├─────────┼──────┼──────┼───────┼───────┼─────────┼─────────┼───────┤
│ Latency │ 2 ms │ 7 ms │ 12 ms │ 14 ms │ 6.29 ms │ 3.33 ms │ 38 ms │
└─────────┴──────┴──────┴───────┴───────┴─────────┴─────────┴───────┘
┌───────────┬─────────┬─────────┬─────────┬─────────┬───────────┬────────┬─────────┐
│ Stat      │ 1%      │ 2.5%    │ 50%     │ 97.5%   │ Avg       │ Stdev  │ Min     │
├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤
│ Req/Sec   │ 9,407   │ 9,407   │ 11,279  │ 11,647  │ 10,982.91 │ 663.35 │ 9,407   │
├───────────┼─────────┼─────────┼─────────┼─────────┼───────────┼────────┼─────────┤
│ Bytes/Sec │ 2.53 MB │ 2.53 MB │ 3.04 MB │ 3.13 MB │ 2.95 MB   │ 178 kB │ 2.53 MB │
└───────────┴─────────┴─────────┴─────────┴─────────┴───────────┴────────┴─────────┘

Req/Bytes counts sampled once per second.
# of samples: 11

121k requests in 11.02s, 32.5 MB read
```