# AGENTS.md

## 项目定位

这是一个在本机运行的求职投递工具。核心不是“普通网站”，而是“后端服务 + 本地浏览器自动化”。

它必须跑在用户自己的电脑上，直接操作本机浏览器页面。不要把它当成适合部署到云服务器的项目。

## 运行前提

- 需要 Java 21
- 需要图形界面环境
- 需要能正常访问招聘网站
- 默认后端端口是 `8888`
- 健康检查地址是 `http://127.0.0.1:8888/api/health`

## 本机启动方式

常用启动命令：

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew bootRun
```

如果要打包后启动：

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew bootJar
java -jar build/libs/get_jobs-0.0.1-SNAPSHOT.jar
```

## 关键目录

- `src/main/java/com/getjobs/worker/manager/PlaywrightManager.java`
  浏览器启动、页面初始化、Boss 相关防护都在这里
- `src/main/resources/stealth-scripts/`
  Boss 相关伪装和空白页拦截脚本
- `src/main/resources/application.yaml`
  端口、数据库路径等基础配置
- `db/getjobs.db`
  本地数据库，运行后会变化，不要把运行时数据误提交

## 这次已经确认过的关键问题

### Boss 直聘会跳成 `about:blank`

这个问题已经在当前项目里做过针对性处理，重点在：

- 启动浏览器时减少明显自动化痕迹
- 给 Boss 注入更完整的伪装脚本
- 拦截页面脚本把地址改成 `about:blank`
- 一旦真的跳空白，自动拉回 Boss 登录页
- 启动时改成顺序初始化，避免几个平台同时抢跑

如果以后这个问题再次出现，优先检查：

1. `PlaywrightManager.java` 里的 Boss 页面初始化逻辑
2. `stealth-scripts/` 里的脚本有没有被改坏
3. Boss 站点是不是又换了新的检测方式

## 验证方式

最少要做这几步：

1. 启动程序
2. 访问健康检查地址，确认服务正常
3. 观察 Boss 页面在启动后几十秒内是否还会掉成 `about:blank`

如果需要看当前 Boss 页地址，可用：

`http://127.0.0.1:8888/api/playwright/status`

## 修改注意事项

- 不要顺手提交 `db/getjobs.db` 的运行结果
- 不要把临时缓存目录（比如 `.gradle-home`）提交进来
- 这个项目依赖真实浏览器行为，很多改动必须实际跑起来验证，不能只看代码
- 遇到 Boss 相关问题，优先做“本机实际观察 + 连续多次检查”，不要只看一次结果
